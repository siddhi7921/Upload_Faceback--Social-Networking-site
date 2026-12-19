"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Music, Pause, Play, Plus, Send, Sparkles, X } from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import { REACTION_LIST } from "@/components/ui/ReactionIcons";
import type { AudienceVisibility, ReactionType, StoryItem } from "@/types/social";

const STORY_GRADIENTS = [
  "linear-gradient(135deg, #1877F2 0%, #7C3AED 100%)",
  "linear-gradient(135deg, #FF512F 0%, #DD2476 100%)",
  "linear-gradient(135deg, #0EA5E9 0%, #10B981 100%)",
  "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
  "linear-gradient(135deg, #111827 0%, #374151 100%)",
];

export function StoriesSection() {
  const {
    data,
    mutateApi,
    messageUser,
    storyCreatorOpen,
    setStoryCreatorOpen,
  } = useFaceback();

  const viewer = data?.viewer;
  const stories = data?.stories ?? [];
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState("");
  const [showViewers, setShowViewers] = useState(false);

  // Story creator form
  const [storyMode, setStoryMode] = useState<"TEXT" | "IMAGE">("TEXT");
  const [storyText, setStoryText] = useState("");
  const [storyImageUrl, setStoryImageUrl] = useState("");
  const [gradient, setGradient] = useState(STORY_GRADIENTS[0]);
  const [fontStyle, setFontStyle] = useState("sans");
  const [sticker, setSticker] = useState("🔥 Vibes");
  const [musicTrack, setMusicTrack] = useState("Midnight Synth • Lo-Fi");
  const [audience, setAudience] = useState<AudienceVisibility>("FRIENDS");

  const activeStory: StoryItem | null =
    activeIndex !== null && stories[activeIndex] ? stories[activeIndex] : null;

  useEffect(() => {
    if (!activeStory || !viewer) return;
    if (!activeStory.viewerIds.includes(viewer.userId)) {
      void mutateApi("/api/stories", { action: "view_story", storyId: activeStory.id });
    }
  }, [activeStory?.id, viewer?.userId]);

  useEffect(() => {
    if (activeIndex === null || paused || stories.length === 0) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (activeIndex < stories.length - 1) {
            setActiveIndex(activeIndex + 1);
            return 0;
          }
          setActiveIndex(null);
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [activeIndex, paused, stories.length]);

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateApi("/api/stories", {
      action: "create_story",
      mediaType: storyMode,
      mediaUrl: storyMode === "IMAGE" ? storyImageUrl : undefined,
      text: storyText,
      gradient,
      fontStyle,
      sticker,
      musicTrack,
      audience,
    });
    setStoryText("");
    setStoryImageUrl("");
    setStoryCreatorOpen(false);
  };

  return (
    <>
      {/* Horizontal Stories Tray */}
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        {/* Create Story Card */}
        <button
          type="button"
          onClick={() => setStoryCreatorOpen(true)}
          className="fb-card group relative h-[196px] w-[114px] shrink-0 cursor-pointer overflow-hidden text-left"
        >
          <img
            src={viewer?.avatarUrl || "/images/profile-pic.jpg"}
            alt="Create story"
            className="h-[138px] w-full object-cover transition-transform group-hover:scale-105"
          />
          <div className="relative flex h-[58px] flex-col items-center justify-end pb-2">
            <span className="absolute -top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-white ring-4 ring-[var(--fb-card)]">
              <Plus className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold">Create story</span>
          </div>
        </button>

        {/* Story Cards */}
        {stories.map((st, idx) => {
          const seen = viewer ? st.viewerIds.includes(viewer.userId) : false;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setProgress(0);
                setPaused(false);
                setShowViewers(false);
              }}
              className="group relative h-[196px] w-[114px] shrink-0 cursor-pointer overflow-hidden rounded-[10px] border border-[var(--fb-divider)] shadow-sm"
              style={
                st.mediaType === "TEXT"
                  ? { background: st.gradient || STORY_GRADIENTS[0] }
                  : undefined
              }
            >
              {st.mediaUrl ? (
                <img
                  src={st.mediaUrl}
                  alt={st.authorName}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-2.5 text-center text-xs font-bold text-white">
                  {st.text}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />
              <div
                className={`absolute top-2.5 left-2.5 h-9 w-9 rounded-full p-[2px] ${
                  seen ? "bg-gray-400" : "bg-[#1877F2]"
                }`}
              >
                <img
                  src={st.authorAvatar}
                  alt={st.authorName}
                  className="h-full w-full rounded-full border-2 border-black/40 object-cover"
                />
              </div>
              <span className="absolute right-2 bottom-2 left-2 truncate text-left text-xs font-semibold text-white">
                {st.authorName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Full-Screen Story Player */}
      {activeStory && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3"
          onMouseDown={() => setPaused(true)}
          onMouseUp={() => setPaused(false)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute top-4 right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveIndex(activeIndex - 1);
                setProgress(0);
              }}
              className="hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:flex"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div
            className="relative mx-3 flex h-[86vh] w-full max-w-[420px] flex-col justify-between overflow-hidden rounded-2xl bg-neutral-900 text-white shadow-2xl"
            style={
              activeStory.mediaType === "TEXT"
                ? { background: activeStory.gradient || STORY_GRADIENTS[0] }
                : undefined
            }
          >
            {/* Segmented Progress Bars */}
            <div className="z-10 p-3">
              <div className="mb-3 flex gap-1.5">
                {stories.map((s, i) => (
                  <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full bg-white transition-all"
                      style={{
                        width:
                          i < activeIndex ? "100%" : i === activeIndex ? `${progress}%` : "0%",
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={activeStory.authorAvatar}
                    alt={activeStory.authorName}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-[#1877F2]"
                  />
                  <div>
                    <div className="text-sm font-semibold">{activeStory.authorName}</div>
                    {activeStory.musicTrack && (
                      <div className="flex items-center gap-1 text-[11px] text-white/80">
                        <Music className="h-3 w-3" /> {activeStory.musicTrack}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="rounded-full bg-black/40 p-1.5"
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Tap Zones */}
            {activeStory.mediaUrl && (
              <img
                src={activeStory.mediaUrl}
                alt={activeStory.authorName}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div className="relative z-10 flex flex-1 items-center justify-center px-6 text-center">
              {activeStory.text && (
                <p
                  className={`text-xl font-bold drop-shadow-md ${
                    activeStory.fontStyle === "serif" ? "font-serif" : "font-sans"
                  }`}
                >
                  {activeStory.text}
                </p>
              )}
              {activeStory.sticker && (
                <span className="absolute bottom-4 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold backdrop-blur">
                  {activeStory.sticker}
                </span>
              )}
            </div>

            {/* Viewer List (for owner) or Reply + Reactions */}
            <div className="relative z-10 space-y-2 bg-gradient-to-t from-black/80 to-transparent p-3">
              {viewer?.userId === activeStory.authorId && (
                <button
                  type="button"
                  onClick={() => setShowViewers((v) => !v)}
                  className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-white/90"
                >
                  <Eye className="h-4 w-4" /> {activeStory.viewerIds.length} viewers
                </button>
              )}
              {showViewers && (
                <div className="rounded-lg bg-black/70 p-2 text-xs">
                  {activeStory.viewerIds.length === 0
                    ? "No viewers yet"
                    : activeStory.viewerIds
                        .map(
                          (vid) =>
                            data?.profiles.find((p) => p.userId === vid)?.displayName ?? vid
                        )
                        .join(", ")}
                </div>
              )}

              <div className="flex items-center gap-2">
                <form
                  className="flex flex-1 gap-1.5"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!replyText.trim()) return;
                    await messageUser(
                      activeStory.authorId,
                      `Replied to your story: "${replyText.trim()}"`
                    );
                    setReplyText("");
                    setActiveIndex(null);
                  }}
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${activeStory.authorName.split(" ")[0]}...`}
                    className="h-9 flex-1 rounded-full border border-white/40 bg-black/40 px-3 text-xs text-white placeholder-white/70 outline-none"
                  />
                  <button
                    type="submit"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#1877F2]"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                <div className="flex gap-1">
                  {REACTION_LIST.slice(0, 4).map((r) => (
                    <button
                      key={r.type}
                      type="button"
                      onClick={() =>
                        void mutateApi("/api/stories", {
                          action: "react_story",
                          storyId: activeStory.id,
                          reactionType: r.type as ReactionType,
                        })
                      }
                      className="cursor-pointer text-lg transition-transform hover:scale-125"
                    >
                      {r.emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {activeIndex < stories.length - 1 && (
            <button
              type="button"
              onClick={() => {
                setActiveIndex(activeIndex + 1);
                setProgress(0);
              }}
              className="hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:flex"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}

      {/* Story Creator Modal */}
      {storyCreatorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={handleCreateStory} className="fb-card w-full max-w-[460px] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--fb-divider)] pb-3">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Sparkles className="h-5 w-5 text-[#1877F2]" /> Create Story (24h)
              </h3>
              <button
                type="button"
                onClick={() => setStoryCreatorOpen(false)}
                className="fb-input rounded-full p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 flex gap-2">
              {(["TEXT", "IMAGE"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setStoryMode(m)}
                  className={`flex-1 cursor-pointer rounded-lg py-2 text-sm font-semibold ${
                    storyMode === m ? "bg-[#1877F2] text-white" : "fb-input"
                  }`}
                >
                  {m === "TEXT" ? "Text Story" : "Photo Story"}
                </button>
              ))}
            </div>

            <div className="space-y-3 text-sm">
              {storyMode === "IMAGE" && (
                <input
                  type="url"
                  value={storyImageUrl}
                  onChange={(e) => setStoryImageUrl(e.target.value)}
                  placeholder="Photo URL (https://...)"
                  required
                  className="fb-input w-full rounded-lg px-3 py-2 outline-none"
                />
              )}

              <textarea
                rows={3}
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder="Write story caption or overlay text..."
                required={storyMode === "TEXT"}
                className="fb-input w-full rounded-lg p-3 outline-none"
              />

              {storyMode === "TEXT" && (
                <div className="flex items-center gap-2">
                  {STORY_GRADIENTS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGradient(g)}
                      className={`h-8 w-8 cursor-pointer rounded-full ${
                        gradient === g ? "ring-2 ring-[#1877F2] ring-offset-2" : ""
                      }`}
                      style={{ background: g }}
                    />
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={fontStyle}
                  onChange={(e) => setFontStyle(e.target.value)}
                  className="fb-input rounded-lg px-2.5 py-2 outline-none"
                >
                  <option value="sans">Modern Sans</option>
                  <option value="serif">Editorial Serif</option>
                </select>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as AudienceVisibility)}
                  className="fb-input rounded-lg px-2.5 py-2 outline-none"
                >
                  <option value="FRIENDS">Friends</option>
                  <option value="PUBLIC">Public</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={sticker}
                  onChange={(e) => setSticker(e.target.value)}
                  placeholder="Sticker tag"
                  className="fb-input rounded-lg px-3 py-2 outline-none"
                />
                <input
                  type="text"
                  value={musicTrack}
                  onChange={(e) => setMusicTrack(e.target.value)}
                  placeholder="Music track overlay"
                  className="fb-input rounded-lg px-3 py-2 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2.5 font-semibold text-white hover:bg-[#166FE5]"
              >
                Share to Story
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
