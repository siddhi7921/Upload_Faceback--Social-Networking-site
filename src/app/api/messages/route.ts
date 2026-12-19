import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getStore, persistStore } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  const state = getStore();
  const viewer =
    state.users.find((u) => u.userId === session.userId) ?? state.users[0];

  const body = (await req.json()) as {
    action: string;
    conversationId?: string;
    targetUserId?: string;
    content?: string;
    attachmentUrl?: string;
    attachmentType?: "IMAGE" | "VIDEO" | "FILE" | "VOICE";
    replyToId?: string;
    sharedListingId?: string;
    sharedPostId?: string;
    messageId?: string;
    emoji?: string;
    themeColor?: string;
    defaultEmoji?: string;
    isTyping?: boolean;
  };

  if (body.action === "start_conversation" && body.targetUserId) {
    const target = state.users.find((u) => u.userId === body.targetUserId);
    if (!target) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }
    let conv = state.conversations.find(
      (c) =>
        !c.isGroup &&
        c.participantIds.includes(viewer.userId) &&
        c.participantIds.includes(target.userId)
    );
    if (!conv) {
      conv = {
        id: `conv_${Date.now()}`,
        title: target.displayName,
        isGroup: false,
        themeColor: "#1877F2",
        defaultEmoji: "👍",
        participantIds: [viewer.userId, target.userId],
        participants: [
          { id: viewer.userId, name: viewer.displayName, avatar: viewer.avatarUrl, isOnline: viewer.isOnline },
          { id: target.userId, name: target.displayName, avatar: target.avatarUrl, isOnline: target.isOnline },
        ],
        isMuted: false,
        isArchived: false,
        typingUserIds: [],
        unreadCount: 0,
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      state.conversations.unshift(conv);
    }

    if (body.content || body.sharedListingId || body.sharedPostId) {
      const listing = body.sharedListingId
        ? state.listings.find((l) => l.id === body.sharedListingId)
        : null;
      const post = body.sharedPostId
        ? state.posts.find((p) => p.id === body.sharedPostId)
        : null;
      conv.messages.push({
        id: `msg_${Date.now()}`,
        conversationId: conv.id,
        senderId: viewer.userId,
        senderName: viewer.displayName,
        senderAvatar: viewer.avatarUrl,
        content: (body.content ?? "").trim(),
        sharedListing: listing
          ? {
              id: listing.id,
              title: listing.title,
              priceCents: listing.priceCents,
              imageUrl: listing.imageUrls[0] || "/images/profile-pic.jpg",
            }
          : null,
        sharedPost: post
          ? {
              id: post.id,
              authorName: post.authorName,
              content: post.content.slice(0, 120),
            }
          : null,
        reactions: {},
        seenByIds: [viewer.userId],
        createdAt: new Date().toISOString(),
      });
      conv.updatedAt = new Date().toISOString();
    }
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  const conv = state.conversations.find((c) => c.id === body.conversationId);
  if (!conv) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  if (body.action === "send_message") {
    const content = (body.content ?? "").trim();
    if (!content && !body.attachmentUrl) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }
    const replyTarget = body.replyToId
      ? conv.messages.find((m) => m.id === body.replyToId)
      : null;

    conv.messages.push({
      id: `msg_${Date.now()}`,
      conversationId: conv.id,
      senderId: viewer.userId,
      senderName: viewer.displayName,
      senderAvatar: viewer.avatarUrl,
      content,
      attachmentUrl: body.attachmentUrl,
      attachmentType: body.attachmentType,
      replyTo: replyTarget
        ? {
            id: replyTarget.id,
            senderName: replyTarget.senderName,
            content: replyTarget.content || "Attachment",
          }
        : null,
      reactions: {},
      seenByIds: [viewer.userId],
      createdAt: new Date().toISOString(),
    });
    conv.typingUserIds = conv.typingUserIds.filter((id) => id !== viewer.userId);
    conv.updatedAt = new Date().toISOString();
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  if (body.action === "react_message" && body.messageId && body.emoji) {
    const msg = conv.messages.find((m) => m.id === body.messageId);
    if (msg) {
      if (msg.reactions[viewer.userId] === body.emoji) {
        delete msg.reactions[viewer.userId];
      } else {
        msg.reactions[viewer.userId] = body.emoji;
      }
      persistStore();
    }
    return NextResponse.json({ conversation: conv });
  }

  if (body.action === "mark_seen") {
    conv.unreadCount = 0;
    for (const msg of conv.messages) {
      if (!msg.seenByIds.includes(viewer.userId)) {
        msg.seenByIds.push(viewer.userId);
      }
    }
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  if (body.action === "set_typing") {
    if (body.isTyping) {
      if (!conv.typingUserIds.includes(viewer.userId)) {
        conv.typingUserIds.push(viewer.userId);
      }
    } else {
      conv.typingUserIds = conv.typingUserIds.filter((id) => id !== viewer.userId);
    }
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  if (body.action === "update_theme") {
    if (body.themeColor) conv.themeColor = body.themeColor;
    if (body.defaultEmoji) conv.defaultEmoji = body.defaultEmoji;
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  if (body.action === "toggle_mute") {
    conv.isMuted = !conv.isMuted;
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  if (body.action === "toggle_archive") {
    conv.isArchived = !conv.isArchived;
    persistStore();
    return NextResponse.json({ conversation: conv });
  }

  return NextResponse.json({ error: "Unsupported message action" }, { status: 400 });
}
