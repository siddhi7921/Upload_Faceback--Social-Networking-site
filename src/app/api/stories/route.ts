import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getStore, persistStore, toggleReactionMap } from "@/lib/store";
import type { AudienceVisibility, ReactionType } from "@/types/social";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  const state = getStore();
  const viewer =
    state.users.find((u) => u.userId === session.userId) ?? state.users[0];

  const body = (await req.json()) as {
    action: string;
    storyId?: string;
    mediaType?: "IMAGE" | "VIDEO" | "TEXT";
    mediaUrl?: string;
    text?: string;
    gradient?: string;
    fontStyle?: string;
    sticker?: string;
    musicTrack?: string;
    audience?: AudienceVisibility;
    reactionType?: ReactionType;
  };

  if (body.action === "create_story") {
    const newStory = {
      id: `st_${Date.now()}`,
      authorId: viewer.userId,
      authorName: viewer.displayName,
      authorAvatar: viewer.avatarUrl,
      mediaType: body.mediaType ?? "TEXT",
      mediaUrl: body.mediaUrl,
      text: body.text ?? "",
      gradient: body.gradient ?? "linear-gradient(135deg, #1877F2 0%, #9333EA 100%)",
      fontStyle: body.fontStyle ?? "sans",
      sticker: body.sticker,
      musicTrack: body.musicTrack,
      audience: body.audience ?? "FRIENDS",
      viewerIds: [],
      reactions: {},
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
    };
    state.stories.unshift(newStory);
    persistStore();
    return NextResponse.json({ story: newStory });
  }

  const story = state.stories.find((s) => s.id === body.storyId);
  if (!story) {
    return NextResponse.json({ error: "Story not found" }, { status: 404 });
  }

  if (body.action === "view_story") {
    if (!story.viewerIds.includes(viewer.userId)) {
      story.viewerIds.push(viewer.userId);
      persistStore();
    }
    return NextResponse.json({ story });
  }

  if (body.action === "react_story") {
    story.reactions = toggleReactionMap(
      story.reactions,
      viewer.userId,
      body.reactionType ?? "LOVE"
    );
    persistStore();
    return NextResponse.json({ story });
  }

  return NextResponse.json({ error: "Unsupported story action" }, { status: 400 });
}
