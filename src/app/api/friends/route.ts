import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getStore, persistStore } from "@/lib/store";
import type { FriendTier } from "@/types/social";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  const state = getStore();
  const viewer =
    state.users.find((u) => u.userId === session.userId) ?? state.users[0];

  const body = (await req.json()) as {
    action: string;
    targetUserId: string;
    tier?: FriendTier;
  };

  if (!body.targetUserId || body.targetUserId === viewer.userId) {
    return NextResponse.json({ error: "Invalid target user" }, { status: 400 });
  }

  const target = state.users.find((u) => u.userId === body.targetUserId);
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const findEdgeIndex = () =>
    state.friendships.findIndex(
      (f) =>
        (f.requesterId === viewer.userId && f.addresseeId === target.userId) ||
        (f.requesterId === target.userId && f.addresseeId === viewer.userId)
    );

  if (body.action === "send_request") {
    const idx = findEdgeIndex();
    if (idx === -1) {
      state.friendships.push({
        id: `fr_${Date.now()}`,
        requesterId: viewer.userId,
        addresseeId: target.userId,
        status: "PENDING",
        tier: "STANDARD",
        isFavorite: false,
      });
    } else {
      state.friendships[idx].requesterId = viewer.userId;
      state.friendships[idx].addresseeId = target.userId;
      state.friendships[idx].status = "PENDING";
    }
    state.notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientId: target.userId,
      actorId: viewer.userId,
      actorName: viewer.displayName,
      actorAvatar: viewer.avatarUrl,
      type: "FRIEND_REQUEST",
      entityType: "user",
      entityId: viewer.userId,
      message: "sent you a friend request.",
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    persistStore();
    return NextResponse.json({ ok: true });
  }

  if (body.action === "cancel_request" || body.action === "unfriend" || body.action === "decline_request") {
    const idx = findEdgeIndex();
    if (idx !== -1) {
      state.friendships.splice(idx, 1);
      persistStore();
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "accept_request") {
    const idx = findEdgeIndex();
    if (idx !== -1) {
      state.friendships[idx].status = "ACCEPTED";
      state.notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientId: state.friendships[idx].requesterId,
        actorId: viewer.userId,
        actorName: viewer.displayName,
        actorAvatar: viewer.avatarUrl,
        type: "FRIEND_ACCEPTED",
        entityType: "user",
        entityId: viewer.userId,
        message: "accepted your friend request.",
        isRead: false,
        createdAt: new Date().toISOString(),
      });
      persistStore();
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "set_tier" && body.tier) {
    const idx = findEdgeIndex();
    if (idx !== -1) {
      state.friendships[idx].tier = body.tier;
      persistStore();
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "toggle_favorite") {
    const idx = findEdgeIndex();
    if (idx !== -1) {
      state.friendships[idx].isFavorite = !state.friendships[idx].isFavorite;
    }
    const follow = state.follows.find(
      (f) => f.followerId === viewer.userId && f.followingId === target.userId
    );
    if (follow) {
      follow.isFavorite = !follow.isFavorite;
    }
    persistStore();
    return NextResponse.json({ ok: true });
  }

  if (body.action === "toggle_follow") {
    const idx = state.follows.findIndex(
      (f) => f.followerId === viewer.userId && f.followingId === target.userId
    );
    if (idx === -1) {
      state.follows.push({
        followerId: viewer.userId,
        followingId: target.userId,
        isFavorite: false,
      });
    } else {
      state.follows.splice(idx, 1);
    }
    persistStore();
    return NextResponse.json({ ok: true });
  }

  if (body.action === "block") {
    if (
      !state.blocks.some(
        (b) => b.blockerId === viewer.userId && b.blockedId === target.userId
      )
    ) {
      state.blocks.push({ blockerId: viewer.userId, blockedId: target.userId });
      const idx = findEdgeIndex();
      if (idx !== -1) state.friendships.splice(idx, 1);
      persistStore();
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "unblock") {
    state.blocks = state.blocks.filter(
      (b) => !(b.blockerId === viewer.userId && b.blockedId === target.userId)
    );
    persistStore();
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported friend action" }, { status: 400 });
}
