import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createInitialState, type FacebackState } from "@/lib/seed-state";
import { canViewPost, canViewProfile, isBlockedBetween } from "@/lib/privacy";
import type {
  CommentNode,
  FriendshipStatus,
  FriendTier,
  PostItem,
  ReactionType,
  UserProfile,
} from "@/types/social";

const STATE_FILE = path.join(os.tmpdir(), "faceback_nextjs_state_v1.json");

const globalStore = globalThis as unknown as {
  __facebackState?: FacebackState;
};

export function getStore(): FacebackState {
  if (globalStore.__facebackState) {
    return globalStore.__facebackState;
  }
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf8");
      const parsed = JSON.parse(raw) as FacebackState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.posts)) {
        globalStore.__facebackState = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seeded state if temp file is unreadable
  }
  const initial = createInitialState();
  globalStore.__facebackState = initial;
  persistStore();
  return initial;
}

export function persistStore(): void {
  if (!globalStore.__facebackState) return;
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(globalStore.__facebackState), "utf8");
  } catch {
    // Safe fallback if temp filesystem is read-only
  }
}

export function getFriendIds(userId: string, state = getStore()): Set<string> {
  const set = new Set<string>();
  for (const edge of state.friendships) {
    if (edge.status !== "ACCEPTED") continue;
    if (edge.requesterId === userId) set.add(edge.addresseeId);
    if (edge.addresseeId === userId) set.add(edge.requesterId);
  }
  return set;
}

export function getFriendshipBetween(
  viewerId: string,
  targetId: string,
  state = getStore()
): { status: FriendshipStatus; tier: FriendTier; isFavorite: boolean } {
  if (viewerId === targetId) {
    return { status: "ACCEPTED", tier: "STANDARD", isFavorite: false };
  }
  const edge = state.friendships.find(
    (f) =>
      (f.requesterId === viewerId && f.addresseeId === targetId) ||
      (f.requesterId === targetId && f.addresseeId === viewerId)
  );
  if (!edge) return { status: "NONE", tier: "STANDARD", isFavorite: false };
  if (edge.status === "ACCEPTED") {
    return { status: "ACCEPTED", tier: edge.tier, isFavorite: edge.isFavorite };
  }
  if (edge.status === "PENDING") {
    return {
      status: edge.requesterId === viewerId ? "PENDING_SENT" : "PENDING_RECEIVED",
      tier: edge.tier,
      isFavorite: edge.isFavorite,
    };
  }
  return { status: "NONE", tier: "STANDARD", isFavorite: false };
}

export function sanitizeUser(
  raw: FacebackState["users"][number],
  viewerId?: string,
  state = getStore()
): UserProfile {
  const { passwordHash: _ignored, ...rest } = raw;
  void _ignored;
  const viewerFriends = viewerId ? getFriendIds(viewerId, state) : new Set<string>();
  const targetFriends = getFriendIds(raw.userId, state);
  let mutualFriendCount = 0;
  for (const id of targetFriends) {
    if (viewerFriends.has(id) && id !== viewerId && id !== raw.userId) {
      mutualFriendCount += 1;
    }
  }
  const relation = viewerId
    ? getFriendshipBetween(viewerId, raw.userId, state)
    : undefined;
  const isFollowing = viewerId
    ? state.follows.some((f) => f.followerId === viewerId && f.followingId === raw.userId)
    : false;
  return {
    ...rest,
    friendCount: targetFriends.size,
    friendshipStatus: relation?.status,
    friendTier: relation?.tier,
    isFavorite: relation?.isFavorite,
    isFollowing,
    mutualFriendCount,
  };
}

export function getVisibleFeedPosts(params: {
  viewerId: string;
  filter?: string;
  groupId?: string;
  pageId?: string;
  authorId?: string;
}): PostItem[] {
  const state = getStore();
  const friendIds = getFriendIds(params.viewerId, state);
  const favoriteIds = new Set(
    state.follows
      .filter((f) => f.followerId === params.viewerId && f.isFavorite)
      .map((f) => f.followingId)
  );
  for (const fr of state.friendships) {
    if (fr.status === "ACCEPTED" && fr.isFavorite) {
      if (fr.requesterId === params.viewerId) favoriteIds.add(fr.addresseeId);
      if (fr.addresseeId === params.viewerId) favoriteIds.add(fr.requesterId);
    }
  }

  return state.posts
    .filter((post) => {
      if (
        !canViewPost({
          viewerId: params.viewerId,
          post,
          friendIds,
          blockPairs: state.blocks,
        })
      ) {
        return false;
      }
      if (params.groupId && post.groupId !== params.groupId) return false;
      if (params.pageId && post.pageId !== params.pageId) return false;
      if (params.authorId && post.authorId !== params.authorId) return false;

      if (params.filter === "FRIENDS") {
        return friendIds.has(post.authorId) || post.authorId === params.viewerId;
      }
      if (params.filter === "FAVORITES") {
        return favoriteIds.has(post.authorId) || post.authorId === params.viewerId;
      }
      if (params.filter === "GROUPS") {
        return Boolean(post.groupId);
      }
      if (params.filter === "PAGES") {
        return Boolean(post.pageId);
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getVisibleProfiles(viewerId: string): UserProfile[] {
  const state = getStore();
  const friendIds = getFriendIds(viewerId, state);
  return state.users
    .filter((u) =>
      canViewProfile({
        viewerId,
        target: u,
        friendIds,
        blockPairs: state.blocks,
      })
    )
    .map((u) => sanitizeUser(u, viewerId, state));
}

export function findAndUpdateComment(
  comments: CommentNode[],
  commentId: string,
  updater: (node: CommentNode) => CommentNode
): boolean {
  for (let i = 0; i < comments.length; i += 1) {
    if (comments[i].id === commentId) {
      comments[i] = updater(comments[i]);
      return true;
    }
    if (findAndUpdateComment(comments[i].replies, commentId, updater)) {
      return true;
    }
  }
  return false;
}

export function addReplyToComment(
  comments: CommentNode[],
  parentCommentId: string,
  reply: CommentNode
): boolean {
  for (const node of comments) {
    if (node.id === parentCommentId) {
      node.replies.push(reply);
      return true;
    }
    if (addReplyToComment(node.replies, parentCommentId, reply)) {
      return true;
    }
  }
  return false;
}

export function toggleReactionMap(
  map: Record<string, ReactionType>,
  userId: string,
  type: ReactionType
): Record<string, ReactionType> {
  const next = { ...map };
  if (next[userId] === type) {
    delete next[userId];
  } else {
    next[userId] = type;
  }
  return next;
}

export function searchEntities(viewerId: string, queryText: string) {
  const state = getStore();
  const q = queryText.trim().toLowerCase();
  const friendIds = getFriendIds(viewerId, state);

  const people = state.users
    .filter(
      (u) =>
        !isBlockedBetween(viewerId, u.userId, state.blocks) &&
        !u.isDeactivated &&
        (u.displayName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.currentCity.toLowerCase().includes(q))
    )
    .map((u) => sanitizeUser(u, viewerId, state));

  const posts = state.posts.filter(
    (p) =>
      canViewPost({ viewerId, post: p, friendIds, blockPairs: state.blocks }) &&
      (p.content.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        (p.checkInLocation ?? "").toLowerCase().includes(q))
  );

  const photos = posts.flatMap((p) =>
    p.media
      .filter((m) => m.mediaType === "IMAGE")
      .map((m) => ({ postId: p.id, authorName: p.authorName, ...m }))
  );

  const reels = state.reels.filter(
    (r) =>
      !isBlockedBetween(viewerId, r.authorId, state.blocks) &&
      (r.caption.toLowerCase().includes(q) || r.authorName.toLowerCase().includes(q))
  );

  const pages = state.pages.filter(
    (pg) =>
      pg.name.toLowerCase().includes(q) ||
      pg.category.toLowerCase().includes(q) ||
      pg.bio.toLowerCase().includes(q)
  );

  const groups = state.groups.filter(
    (g) =>
      (g.visibility === "VISIBLE" || g.viewerStatus === "APPROVED") &&
      (g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q))
  );

  const marketplace = state.listings.filter(
    (l) =>
      !isBlockedBetween(viewerId, l.sellerId, state.blocks) &&
      (l.title.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q))
  );

  const events = state.events.filter(
    (e) =>
      e.title.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q)
  );

  return { people, posts, photos, reels, pages, groups, marketplace, events };
}
