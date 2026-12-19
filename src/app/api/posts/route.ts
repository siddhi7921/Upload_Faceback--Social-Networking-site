import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  addReplyToComment,
  findAndUpdateComment,
  getStore,
  getVisibleFeedPosts,
  persistStore,
  toggleReactionMap,
} from "@/lib/store";
import type {
  AudienceVisibility,
  CommentNode,
  PostMediaItem,
  ReactionType,
} from "@/types/social";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  const filter = req.nextUrl.searchParams.get("filter") ?? "ALL";
  const cursor = Number(req.nextUrl.searchParams.get("cursor") ?? "0");
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? "10");

  const all = getVisibleFeedPosts({ viewerId: session.userId, filter });
  const items = all.slice(cursor, cursor + limit);
  const nextCursor = cursor + limit < all.length ? cursor + limit : null;

  return NextResponse.json({ items, nextCursor });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  const state = getStore();
  const viewer =
    state.users.find((u) => u.userId === session.userId) ?? state.users[0];
  const actingPage = session.actingAsPageId
    ? state.pages.find((p) => p.id === session.actingAsPageId)
    : null;

  const body = (await req.json()) as {
    action: string;
    postId?: string;
    content?: string;
    audience?: AudienceVisibility;
    excludedUserIds?: string[];
    allowedUserIds?: string[];
    backgroundPreset?: string | null;
    feelingActivity?: string | null;
    checkInLocation?: string | null;
    taggedUserIds?: string[];
    mediaUrls?: Array<{ url: string; mediaType: "IMAGE" | "VIDEO" | "GIF"; caption?: string }>;
    linkUrl?: string;
    pollQuestion?: string;
    pollOptions?: string[];
    lifeEvent?: { title: string; icon: string } | null;
    groupId?: string | null;
    reactionType?: ReactionType;
    optionId?: string;
    commentId?: string;
    parentCommentId?: string | null;
    commentMediaUrl?: string;
    shareTarget?: "FEED" | "STORY";
  };

  if (body.action === "create_post") {
    const postId = `post_${Date.now()}`;
    const media: PostMediaItem[] = (body.mediaUrls ?? []).map((m, idx) => ({
      id: `pm_${Date.now()}_${idx}`,
      url: m.url,
      mediaType: m.mediaType,
      caption: m.caption ?? "",
    }));
    const taggedUsers = (body.taggedUserIds ?? [])
      .map((id) => state.users.find((u) => u.userId === id))
      .filter((u): u is NonNullable<typeof u> => Boolean(u))
      .map((u) => ({ id: u.userId, name: u.displayName }));

    const group = body.groupId
      ? state.groups.find((g) => g.id === body.groupId)
      : null;

    const newPost = {
      id: postId,
      authorId: viewer.userId,
      authorName: actingPage ? actingPage.name : viewer.displayName,
      authorUsername: actingPage ? actingPage.slug : viewer.username,
      authorAvatar: actingPage ? actingPage.avatarUrl : viewer.avatarUrl,
      authorVerified: Boolean(actingPage),
      pageId: actingPage ? actingPage.id : null,
      pageName: actingPage ? actingPage.name : null,
      groupId: group ? group.id : null,
      groupName: group ? group.name : null,
      content: (body.content ?? "").trim(),
      backgroundPreset: media.length === 0 ? body.backgroundPreset ?? null : null,
      feelingActivity: body.feelingActivity ?? null,
      checkInLocation: body.checkInLocation ?? null,
      taggedUsers,
      audience: body.audience ?? viewer.defaultPostAudience,
      excludedUserIds: body.excludedUserIds ?? [],
      allowedUserIds: body.allowedUserIds ?? [],
      media,
      linkPreview: body.linkUrl
        ? {
            url: body.linkUrl,
            title: body.linkUrl.replace(/^https?:\/\//, "").split("/")[0],
            description: "Shared external link preview",
          }
        : null,
      poll:
        body.pollQuestion && body.pollOptions && body.pollOptions.length >= 2
          ? {
              question: body.pollQuestion,
              options: body.pollOptions.map((label, i) => ({
                id: `opt_${Date.now()}_${i}`,
                label,
                voterIds: [],
              })),
            }
          : null,
      lifeEvent: body.lifeEvent ?? null,
      reactions: {},
      comments: [],
      shareCount: 0,
      isPinned: false,
      isSaved: false,
      notificationsOn: true,
      createdAt: new Date().toISOString(),
    };

    state.posts.unshift(newPost);
    state.activityLogs.unshift({
      id: `act_${Date.now()}`,
      userId: viewer.userId,
      action: "POST",
      target: postId,
      summary: `Created a ${newPost.audience} post${newPost.groupName ? ` in ${newPost.groupName}` : ""}`,
      createdAt: new Date().toISOString(),
    });
    persistStore();
    return NextResponse.json({ post: newPost });
  }

  const post = state.posts.find((p) => p.id === body.postId);
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  if (body.action === "react_post") {
    const type: ReactionType = body.reactionType ?? "LIKE";
    post.reactions = toggleReactionMap(post.reactions, viewer.userId, type);
    if (post.authorId !== viewer.userId && post.reactions[viewer.userId]) {
      state.notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientId: post.authorId,
        actorId: viewer.userId,
        actorName: viewer.displayName,
        actorAvatar: viewer.avatarUrl,
        type: "REACTION",
        entityType: "post",
        entityId: post.id,
        message: `reacted ${type} to your post.`,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    state.activityLogs.unshift({
      id: `act_${Date.now()}`,
      userId: viewer.userId,
      action: "REACTION",
      target: post.id,
      summary: `Reacted ${type} to ${post.authorName}'s post`,
      createdAt: new Date().toISOString(),
    });
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "vote_poll" && post.poll && body.optionId) {
    for (const opt of post.poll.options) {
      opt.voterIds = opt.voterIds.filter((id) => id !== viewer.userId);
      if (opt.id === body.optionId) {
        opt.voterIds.push(viewer.userId);
      }
    }
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "add_comment") {
    const content = (body.content ?? "").trim();
    if (!content && !body.commentMediaUrl) {
      return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    }
    const newComment: CommentNode = {
      id: `cmt_${Date.now()}`,
      postId: post.id,
      authorId: viewer.userId,
      authorName: actingPage ? actingPage.name : viewer.displayName,
      authorAvatar: actingPage ? actingPage.avatarUrl : viewer.avatarUrl,
      authorBadge: post.authorId === viewer.userId ? "Author" : undefined,
      parentCommentId: body.parentCommentId ?? null,
      content,
      mediaUrl: body.commentMediaUrl,
      isPinned: false,
      reactionCount: 0,
      viewerReaction: null,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    if (body.parentCommentId) {
      addReplyToComment(post.comments, body.parentCommentId, newComment);
    } else {
      post.comments.push(newComment);
    }
    if (post.authorId !== viewer.userId) {
      state.notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientId: post.authorId,
        actorId: viewer.userId,
        actorName: viewer.displayName,
        actorAvatar: viewer.avatarUrl,
        type: "COMMENT",
        entityType: "post",
        entityId: post.id,
        message: `commented on your post: "${content.slice(0, 60)}"`,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    state.activityLogs.unshift({
      id: `act_${Date.now()}`,
      userId: viewer.userId,
      action: "COMMENT",
      target: post.id,
      summary: `Commented on ${post.authorName}'s post`,
      createdAt: new Date().toISOString(),
    });
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "react_comment" && body.commentId) {
    const type: ReactionType = body.reactionType ?? "LIKE";
    findAndUpdateComment(post.comments, body.commentId, (node) => {
      const toggledOff = node.viewerReaction === type;
      return {
        ...node,
        viewerReaction: toggledOff ? null : type,
        reactionCount: toggledOff
          ? Math.max(0, node.reactionCount - 1)
          : node.viewerReaction
          ? node.reactionCount
          : node.reactionCount + 1,
      };
    });
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "pin_comment" && body.commentId) {
    findAndUpdateComment(post.comments, body.commentId, (node) => ({
      ...node,
      isPinned: !node.isPinned,
    }));
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "edit_post") {
    if (post.authorId !== viewer.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (typeof body.content === "string") post.content = body.content.trim();
    if (body.audience) post.audience = body.audience;
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "delete_post") {
    if (post.authorId !== viewer.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    state.posts = state.posts.filter((p) => p.id !== post.id);
    persistStore();
    return NextResponse.json({ deleted: true });
  }

  if (body.action === "toggle_save") {
    post.isSaved = !post.isSaved;
    const cols = state.savedCollections[viewer.userId] ?? [];
    if (cols[0]) {
      if (post.isSaved) {
        if (!cols[0].items.some((i) => i.refId === post.id)) {
          cols[0].items.unshift({
            id: `si_${Date.now()}`,
            kind: "POST",
            refId: post.id,
            title: post.content.slice(0, 56) || `Post by ${post.authorName}`,
            subtitle: `Post by ${post.authorName}`,
            thumbnail: post.media[0]?.url || post.authorAvatar,
            savedAt: new Date().toISOString(),
          });
        }
      } else {
        for (const c of cols) {
          c.items = c.items.filter((i) => i.refId !== post.id);
        }
      }
    }
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "toggle_notifications") {
    post.notificationsOn = !post.notificationsOn;
    persistStore();
    return NextResponse.json({ post });
  }

  if (body.action === "share_post") {
    post.shareCount += 1;
    if (body.shareTarget === "STORY") {
      state.stories.unshift({
        id: `st_${Date.now()}`,
        authorId: viewer.userId,
        authorName: viewer.displayName,
        authorAvatar: viewer.avatarUrl,
        mediaType: post.media[0]?.url ? "IMAGE" : "TEXT",
        mediaUrl: post.media[0]?.url,
        text: `Shared from ${post.authorName}: ${post.content.slice(0, 90)}`,
        gradient: "linear-gradient(135deg, #1877F2 0%, #0EA5E9 100%)",
        fontStyle: "sans",
        audience: "FRIENDS",
        viewerIds: [],
        reactions: {},
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
      });
    } else {
      state.posts.unshift({
        id: `post_share_${Date.now()}`,
        authorId: viewer.userId,
        authorName: viewer.displayName,
        authorUsername: viewer.username,
        authorAvatar: viewer.avatarUrl,
        content: (body.content ?? "").trim() || `Shared ${post.authorName}'s post`,
        taggedUsers: [],
        audience: body.audience ?? "PUBLIC",
        excludedUserIds: [],
        allowedUserIds: [],
        media: [],
        sharedPost: post,
        reactions: {},
        comments: [],
        shareCount: 0,
        isPinned: false,
        isSaved: false,
        notificationsOn: true,
        createdAt: new Date().toISOString(),
      });
    }
    persistStore();
    return NextResponse.json({ shared: true });
  }

  return NextResponse.json({ error: "Unsupported post action" }, { status: 400 });
}
