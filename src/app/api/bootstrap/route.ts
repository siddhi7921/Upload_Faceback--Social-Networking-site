import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import {
  getFriendIds,
  getStore,
  getVisibleFeedPosts,
  getVisibleProfiles,
  sanitizeUser,
  searchEntities,
} from "@/lib/store";
import { isBlockedBetween } from "@/lib/privacy";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  const state = getStore();
  const viewerRaw =
    state.users.find((u) => u.userId === session.userId) ?? state.users[0];
  const viewer = sanitizeUser(viewerRaw, viewerRaw.userId, state);
  const friendIds = getFriendIds(viewer.userId, state);

  const filter = req.nextUrl.searchParams.get("filter") ?? "ALL";
  const q = req.nextUrl.searchParams.get("q");

  const visiblePosts = getVisibleFeedPosts({
    viewerId: viewer.userId,
    filter,
  });

  const visibleStories = state.stories.filter((st) => {
    if (new Date(st.expiresAt).getTime() <= Date.now()) return false;
    if (isBlockedBetween(viewer.userId, st.authorId, state.blocks)) return false;
    if (st.authorId === viewer.userId) return true;
    if (st.audience === "PUBLIC") return true;
    if (st.audience === "FRIENDS") return friendIds.has(st.authorId);
    return false;
  });

  const visibleProfiles = getVisibleProfiles(viewer.userId);
  const accounts = session.accountIds
    .map((id) => state.users.find((u) => u.userId === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u))
    .map((u) => sanitizeUser(u, viewer.userId, state));

  const blockedUsers = state.blocks
    .filter((b) => b.blockerId === viewer.userId)
    .map((b) => state.users.find((u) => u.userId === b.blockedId))
    .filter((u): u is NonNullable<typeof u> => Boolean(u))
    .map((u) => sanitizeUser(u, viewer.userId, state));

  const viewerConversations = state.conversations.filter((c) =>
    c.participantIds.includes(viewer.userId)
  );

  const viewerNotifications = state.notifications
    .filter((n) => n.recipientId === viewer.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const viewerLogs = state.activityLogs
    .filter((l) => l.userId === viewer.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const searchResults = q ? searchEntities(viewer.userId, q) : null;

  return NextResponse.json({
    viewer,
    actingAsPageId: session.actingAsPageId,
    accounts,
    profiles: visibleProfiles,
    blockedUsers,
    posts: visiblePosts,
    stories: visibleStories,
    reels: state.reels.filter((r) => !isBlockedBetween(viewer.userId, r.authorId, state.blocks)),
    groups: state.groups.filter((g) => g.visibility === "VISIBLE" || g.viewerStatus === "APPROVED"),
    pages: state.pages,
    listings: state.listings.filter((l) => !isBlockedBetween(viewer.userId, l.sellerId, state.blocks)),
    events: state.events,
    conversations: viewerConversations,
    notifications: viewerNotifications,
    savedCollections: state.savedCollections[viewer.userId] ?? [],
    activityLogs: viewerLogs,
    activeSessions: state.sessions[viewer.userId] ?? [],
    searchHistory: state.searchHistory[viewer.userId] ?? [],
    searchResults,
  });
}
