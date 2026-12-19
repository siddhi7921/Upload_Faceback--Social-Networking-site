import type { AudienceVisibility, PostItem, UserProfile } from "@/types/social";

export function isBlockedBetween(
  userA: string,
  userB: string,
  blockPairs: Array<{ blockerId: string; blockedId: string }>
): boolean {
  return blockPairs.some(
    (b) =>
      (b.blockerId === userA && b.blockedId === userB) ||
      (b.blockerId === userB && b.blockedId === userA)
  );
}

export function canViewPost(params: {
  viewerId: string;
  post: Pick<
    PostItem,
    "authorId" | "audience" | "excludedUserIds" | "allowedUserIds"
  >;
  friendIds: Set<string>;
  blockPairs: Array<{ blockerId: string; blockedId: string }>;
}): boolean {
  const { viewerId, post, friendIds, blockPairs } = params;

  if (isBlockedBetween(viewerId, post.authorId, blockPairs)) {
    return false;
  }

  if (viewerId === post.authorId) {
    return true;
  }

  const audience: AudienceVisibility = post.audience;
  switch (audience) {
    case "PUBLIC":
      return true;
    case "FRIENDS":
      return friendIds.has(post.authorId);
    case "FRIENDS_EXCEPT":
      return (
        friendIds.has(post.authorId) && !post.excludedUserIds.includes(viewerId)
      );
    case "SPECIFIC_FRIENDS":
      return post.allowedUserIds.includes(viewerId);
    case "ONLY_ME":
      return false;
    default:
      return false;
  }
}

export function canViewProfile(params: {
  viewerId: string;
  target: Pick<UserProfile, "userId" | "profileVisibility" | "isDeactivated">;
  friendIds: Set<string>;
  blockPairs: Array<{ blockerId: string; blockedId: string }>;
}): boolean {
  const { viewerId, target, friendIds, blockPairs } = params;

  if (target.isDeactivated && viewerId !== target.userId) {
    return false;
  }

  if (isBlockedBetween(viewerId, target.userId, blockPairs)) {
    return false;
  }

  if (viewerId === target.userId) {
    return true;
  }

  if (target.profileVisibility === "ONLY_ME") {
    return false;
  }

  if (target.profileVisibility === "FRIENDS") {
    return friendIds.has(target.userId);
  }

  return true;
}
