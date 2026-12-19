import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getStore, persistStore, toggleReactionMap } from "@/lib/store";
import type { AudienceVisibility, ReactionType } from "@/types/social";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  const state = getStore();
  const viewer =
    state.users.find((u) => u.userId === session.userId) ?? state.users[0];

  const body = (await req.json()) as Record<string, unknown>;
  const action = String(body.action ?? "");

  // --- REELS ---
  if (action === "create_reel") {
    const newReel = {
      id: `reel_${Date.now()}`,
      authorId: viewer.userId,
      authorName: viewer.displayName,
      authorAvatar: viewer.avatarUrl,
      videoUrl:
        String(body.videoUrl ?? "").trim() ||
        "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      posterUrl:
        String(body.posterUrl ?? "").trim() ||
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=700&q=80",
      caption: String(body.caption ?? "").trim() || "New Reel",
      audioTrack: String(body.audioTrack ?? "").trim() || `Original Audio • ${viewer.displayName}`,
      durationSec: 15,
      reactions: {},
      comments: [],
      shareCount: 0,
      isSaved: false,
      isFollowingAuthor: false,
      createdAt: new Date().toISOString(),
    };
    state.reels.unshift(newReel);
    persistStore();
    return NextResponse.json({ reel: newReel });
  }

  if (action === "react_reel") {
    const reel = state.reels.find((r) => r.id === body.reelId);
    if (!reel) return NextResponse.json({ error: "Reel not found" }, { status: 404 });
    reel.reactions = toggleReactionMap(
      reel.reactions,
      viewer.userId,
      (body.reactionType as ReactionType) ?? "LOVE"
    );
    persistStore();
    return NextResponse.json({ reel });
  }

  if (action === "comment_reel") {
    const reel = state.reels.find((r) => r.id === body.reelId);
    if (!reel) return NextResponse.json({ error: "Reel not found" }, { status: 404 });
    const content = String(body.content ?? "").trim();
    if (!content) return NextResponse.json({ error: "Empty comment" }, { status: 400 });
    reel.comments.push({
      id: `rc_${Date.now()}`,
      postId: reel.id,
      authorId: viewer.userId,
      authorName: viewer.displayName,
      authorAvatar: viewer.avatarUrl,
      content,
      isPinned: false,
      reactionCount: 0,
      createdAt: new Date().toISOString(),
      replies: [],
    });
    persistStore();
    return NextResponse.json({ reel });
  }

  // --- GROUPS ---
  if (action === "create_group") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Group name required" }, { status: 400 });
    const group = {
      id: `grp_${Date.now()}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: String(body.description ?? "").trim(),
      coverUrl:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      privacy: (body.privacy as "PUBLIC" | "PRIVATE") ?? "PUBLIC",
      visibility: (body.visibility as "VISIBLE" | "HIDDEN") ?? "VISIBLE",
      rules: ["Be kind and constructive."],
      flaggedKeywords: [],
      requirePostApproval: false,
      memberCount: 1,
      viewerRole: "ADMIN" as const,
      viewerStatus: "APPROVED" as const,
      members: [
        {
          userId: viewer.userId,
          name: viewer.displayName,
          avatar: viewer.avatarUrl,
          role: "ADMIN" as const,
          status: "APPROVED" as const,
        },
      ],
      events: [],
      files: [],
      createdAt: new Date().toISOString(),
    };
    state.groups.unshift(group);
    persistStore();
    return NextResponse.json({ group });
  }

  if (action === "join_group") {
    const grp = state.groups.find((g) => g.id === body.groupId);
    if (!grp) return NextResponse.json({ error: "Group not found" }, { status: 404 });
    if (grp.viewerStatus === "NONE") {
      grp.viewerStatus = grp.privacy === "PUBLIC" ? "APPROVED" : "PENDING";
      grp.viewerRole = "MEMBER";
      if (grp.viewerStatus === "APPROVED") grp.memberCount += 1;
      grp.members.push({
        userId: viewer.userId,
        name: viewer.displayName,
        avatar: viewer.avatarUrl,
        role: "MEMBER",
        status: grp.viewerStatus,
      });
    } else {
      grp.viewerStatus = "NONE";
      grp.viewerRole = "NONE";
      grp.memberCount = Math.max(0, grp.memberCount - 1);
      grp.members = grp.members.filter((m) => m.userId !== viewer.userId);
    }
    persistStore();
    return NextResponse.json({ group: grp });
  }

  if (action === "approve_group_member") {
    const grp = state.groups.find((g) => g.id === body.groupId);
    if (!grp) return NextResponse.json({ error: "Group not found" }, { status: 404 });
    const member = grp.members.find((m) => m.userId === body.targetUserId);
    if (member && member.status === "PENDING") {
      member.status = "APPROVED";
      grp.memberCount += 1;
      persistStore();
    }
    return NextResponse.json({ group: grp });
  }

  // --- PAGES ---
  if (action === "create_page") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Page name required" }, { status: 400 });
    const page = {
      id: `page_${Date.now()}`,
      ownerId: viewer.userId,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: String(body.category ?? "Creator"),
      bio: String(body.bio ?? ""),
      avatarUrl: viewer.avatarUrl,
      coverUrl:
        "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80",
      website: String(body.website ?? ""),
      email: viewer.email,
      phone: "",
      followerCount: 1,
      likeCount: 1,
      isFollowing: true,
      reviews: [],
      services: [],
      insights: { postReach: 120, engagement: 24, followerGrowthPct: 5.0 },
      createdAt: new Date().toISOString(),
    };
    state.pages.unshift(page);
    persistStore();
    return NextResponse.json({ page });
  }

  if (action === "toggle_follow_page") {
    const page = state.pages.find((p) => p.id === body.pageId);
    if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });
    page.isFollowing = !page.isFollowing;
    page.followerCount += page.isFollowing ? 1 : -1;
    persistStore();
    return NextResponse.json({ page });
  }

  // --- MARKETPLACE ---
  if (action === "create_listing") {
    const title = String(body.title ?? "").trim();
    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
    const imageUrls = Array.isArray(body.imageUrls) && body.imageUrls.length > 0
      ? (body.imageUrls as string[])
      : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80"];
    const listing = {
      id: `lst_${Date.now()}`,
      sellerId: viewer.userId,
      sellerName: viewer.displayName,
      sellerAvatar: viewer.avatarUrl,
      sellerJoinedYear: 2022,
      title,
      priceCents: Math.max(0, Math.round(Number(body.priceDollars ?? 0) * 100)),
      currency: "USD",
      category: String(body.category ?? "Electronics"),
      condition: (body.condition as "NEW" | "LIKE_NEW" | "GOOD" | "FAIR") ?? "GOOD",
      description: String(body.description ?? "").trim(),
      location: String(body.location ?? viewer.currentCity) || "Kolkata, India",
      radiusKm: 25,
      imageUrls,
      isSold: false,
      isSaved: false,
      createdAt: new Date().toISOString(),
    };
    state.listings.unshift(listing);
    persistStore();
    return NextResponse.json({ listing });
  }

  if (action === "toggle_save_listing") {
    const listing = state.listings.find((l) => l.id === body.listingId);
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    listing.isSaved = !listing.isSaved;
    const cols = state.savedCollections[viewer.userId] ?? [];
    if (cols[0]) {
      if (listing.isSaved) {
        cols[0].items.unshift({
          id: `si_${Date.now()}`,
          kind: "LISTING",
          refId: listing.id,
          title: listing.title,
          subtitle: `$${(listing.priceCents / 100).toFixed(0)} • ${listing.location}`,
          thumbnail: listing.imageUrls[0],
          savedAt: new Date().toISOString(),
        });
      } else {
        for (const c of cols) c.items = c.items.filter((i) => i.refId !== listing.id);
      }
    }
    persistStore();
    return NextResponse.json({ listing });
  }

  // --- EVENTS ---
  if (action === "create_event") {
    const title = String(body.title ?? "").trim();
    if (!title) return NextResponse.json({ error: "Event title required" }, { status: 400 });
    const event = {
      id: `evt_${Date.now()}`,
      hostId: viewer.userId,
      hostName: viewer.displayName,
      hostAvatar: viewer.avatarUrl,
      title,
      description: String(body.description ?? ""),
      coverUrl:
        "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
      format: (body.format as "IN_PERSON" | "ONLINE") ?? "IN_PERSON",
      location: String(body.location ?? "Online"),
      startsAt: String(body.startsAt ?? new Date(Date.now() + 86400_000 * 3).toISOString()),
      goingCount: 1,
      interestedCount: 0,
      viewerRsvp: "GOING" as const,
      discussionPosts: [],
      createdAt: new Date().toISOString(),
    };
    state.events.unshift(event);
    persistStore();
    return NextResponse.json({ event });
  }

  if (action === "rsvp_event") {
    const evt = state.events.find((e) => e.id === body.eventId);
    if (!evt) return NextResponse.json({ error: "Event not found" }, { status: 404 });
    const prev = evt.viewerRsvp;
    const next = (body.status as "GOING" | "INTERESTED" | "CANT_GO") ?? "INTERESTED";
    if (prev === "GOING") evt.goingCount = Math.max(0, evt.goingCount - 1);
    if (prev === "INTERESTED") evt.interestedCount = Math.max(0, evt.interestedCount - 1);
    evt.viewerRsvp = next;
    if (next === "GOING") evt.goingCount += 1;
    if (next === "INTERESTED") evt.interestedCount += 1;
    persistStore();
    return NextResponse.json({ event: evt });
  }

  if (action === "event_discussion") {
    const evt = state.events.find((e) => e.id === body.eventId);
    if (!evt) return NextResponse.json({ error: "Event not found" }, { status: 404 });
    const text = String(body.text ?? "").trim();
    if (!text) return NextResponse.json({ error: "Text required" }, { status: 400 });
    evt.discussionPosts.unshift({
      id: `ed_${Date.now()}`,
      authorName: viewer.displayName,
      authorAvatar: viewer.avatarUrl,
      text,
      createdAt: new Date().toISOString(),
    });
    persistStore();
    return NextResponse.json({ event: evt });
  }

  // --- SAVED COLLECTIONS ---
  if (action === "create_collection") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Collection name required" }, { status: 400 });
    state.savedCollections[viewer.userId] = state.savedCollections[viewer.userId] ?? [];
    state.savedCollections[viewer.userId].push({
      id: `col_${Date.now()}`,
      name,
      items: [],
    });
    persistStore();
    return NextResponse.json({ collections: state.savedCollections[viewer.userId] });
  }

  // --- NOTIFICATIONS ---
  if (action === "mark_notifications_read") {
    for (const n of state.notifications) {
      if (n.recipientId === viewer.userId) {
        if (!body.notificationId || n.id === body.notificationId) {
          n.isRead = true;
        }
      }
    }
    persistStore();
    return NextResponse.json({ ok: true });
  }

  // --- SEARCH HISTORY ---
  if (action === "record_search") {
    const q = String(body.query ?? "").trim();
    if (q) {
      const list = state.searchHistory[viewer.userId] ?? [];
      state.searchHistory[viewer.userId] = [q, ...list.filter((x) => x !== q)].slice(0, 8);
      persistStore();
    }
    return NextResponse.json({ ok: true });
  }

  // --- PROFILE UPDATE ---
  if (action === "update_profile") {
    const fields = [
      "displayName",
      "bio",
      "pronouns",
      "workplace",
      "roleTitle",
      "education",
      "currentCity",
      "hometown",
      "relationship",
      "website",
      "favoriteQuotes",
      "avatarUrl",
      "coverUrl",
    ] as const;
    for (const key of fields) {
      const value = body[key];
      if (typeof value === "string") {
        viewer[key] = value;
      }
    }
    if (typeof body.coverPositionY === "number") {
      viewer.coverPositionY = Math.max(0, Math.min(100, body.coverPositionY));
    }
    if (Array.isArray(body.hobbies)) viewer.hobbies = body.hobbies as string[];
    if (Array.isArray(body.travelPlans)) viewer.travelPlans = body.travelPlans as string[];
    persistStore();
    return NextResponse.json({ viewer });
  }

  // --- SETTINGS & PRIVACY ---
  if (action === "update_settings") {
    if (typeof body.twoFactorEnabled === "boolean") {
      viewer.twoFactorEnabled = body.twoFactorEnabled;
    }
    if (typeof body.showActiveStatus === "boolean") {
      viewer.showActiveStatus = body.showActiveStatus;
      viewer.isOnline = body.showActiveStatus;
    }
    if (typeof body.defaultPostAudience === "string") {
      viewer.defaultPostAudience = body.defaultPostAudience as AudienceVisibility;
    }
    if (typeof body.profileVisibility === "string") {
      viewer.profileVisibility = body.profileVisibility as AudienceVisibility;
    }
    if (typeof body.isDeactivated === "boolean") {
      viewer.isDeactivated = body.isDeactivated;
    }
    if (body.revokeSessionId) {
      state.sessions[viewer.userId] = (state.sessions[viewer.userId] ?? []).filter(
        (s) => s.id !== body.revokeSessionId
      );
    }
    persistStore();
    return NextResponse.json({ viewer });
  }

  return NextResponse.json({ error: "Unsupported social-hub action" }, { status: 400 });
}
