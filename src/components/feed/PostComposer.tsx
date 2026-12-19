"use client";

import React, { useState } from "react";
import {
  BarChart3,
  CalendarHeart,
  Globe,
  ImagePlus,
  Link2,
  Lock,
  MapPin,
  Smile,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import type { AudienceVisibility } from "@/types/social";

const BG_PRESETS = [
  null,
  "linear-gradient(135deg, #1877F2 0%, #7C3AED 100%)",
  "linear-gradient(135deg, #EC4899 0%, #F43F5E 100%)",
  "linear-gradient(135deg, #059669 0%, #0EA5E9 100%)",
  "linear-gradient(135deg, #111827 0%, #1F2937 100%)",
];

const FEELINGS = [
  "feeling happy 😊",
  "celebrating Launch Day 🎉",
  "feeling inspired ✨",
  "drinking coffee ☕",
  "coding late night 💻",
];

export function PostComposerTrigger({ groupId }: { groupId?: string }) {
  const { data, setComposerOpen, setComposerPresetMode, openProfile } = useFaceback();
  const viewer = data?.viewer;
  const actingPage = data?.actingAsPageId
    ? data.pages.find((p) => p.id === data.actingAsPageId)
    : null;

  return (
    <div className="fb-card p-3.5">
      <div className="flex items-center gap-2.5 border-b border-[var(--fb-divider)] pb-3">
        <button
          type="button"
          onClick={() => viewer && openProfile(viewer.userId)}
          className="cursor-pointer"
        >
          <img
            src={actingPage?.avatarUrl || viewer?.avatarUrl || "/images/profile-pic.jpg"}
            alt="Profile"
            className="h-10 w-10 rounded-full object-cover"
          />
        </button>
        <button
          type="button"
          onClick={() => {
            setComposerPresetMode("POST");
            setComposerOpen(true);
          }}
          className="fb-input fb-hover flex-1 cursor-pointer rounded-full px-4 py-2.5 text-left text-[15px] text-[var(--fb-text-secondary)]"
        >
          What&apos;s on your mind, {actingPage?.name || viewer?.firstName || "friend"}?
          {groupId ? " (Posting to Group)" : ""}
        </button>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1 text-sm font-semibold text-[var(--fb-text-secondary)]">
        <button
          type="button"
          onClick={() => {
            setComposerPresetMode("POST");
            setComposerOpen(true);
          }}
          className="fb-hover flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2"
        >
          <Video className="h-5 w-5 text-[#F3425F]" />
          <span className="hidden sm:inline">Live / Video</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setComposerPresetMode("POST");
            setComposerOpen(true);
          }}
          className="fb-hover flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2"
        >
          <ImagePlus className="h-5 w-5 text-[#45BD62]" />
          <span className="hidden sm:inline">Photo/GIF</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setComposerPresetMode("LIFE_EVENT");
            setComposerOpen(true);
          }}
          className="fb-hover flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2"
        >
          <Smile className="h-5 w-5 text-[#F7B928]" />
          <span className="hidden sm:inline">Feeling/Event</span>
        </button>
      </div>
    </div>
  );
}

export function PostComposerModal({ defaultGroupId }: { defaultGroupId?: string }) {
  const {
    data,
    mutateApi,
    composerOpen,
    setComposerOpen,
    composerPresetMode,
  } = useFaceback();

  const viewer = data?.viewer;
  const profiles = (data?.profiles ?? []).filter((p) => p.userId !== viewer?.userId);

  const [content, setContent] = useState("");
  const [audience, setAudience] = useState<AudienceVisibility>(
    viewer?.defaultPostAudience ?? "PUBLIC"
  );
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [allowedIds, setAllowedIds] = useState<string[]>([]);
  const [bgPreset, setBgPreset] = useState<string | null>(null);
  const [feeling, setFeeling] = useState("");
  const [location, setLocation] = useState("");
  const [taggedIds, setTaggedIds] = useState<string[]>([]);
  const [mediaInput, setMediaInput] = useState("");
  const [mediaList, setMediaList] = useState<
    Array<{ url: string; mediaType: "IMAGE" | "VIDEO" | "GIF" }>
  >([]);
  const [linkUrl, setLinkUrl] = useState("");
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptionsText, setPollOptionsText] = useState("Option A\nOption B");
  const [lifeEventTitle, setLifeEventTitle] = useState("");
  const [groupId, setGroupId] = useState(defaultGroupId ?? "");
  const [submitting, setSubmitting] = useState(false);

  if (!composerOpen || !viewer) return null;

  const audienceIcon =
    audience === "PUBLIC" ? (
      <Globe className="h-3.5 w-3.5" />
    ) : audience === "ONLY_ME" ? (
      <Lock className="h-3.5 w-3.5" />
    ) : (
      <Users className="h-3.5 w-3.5" />
    );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setMediaList((prev) => [
            ...prev,
            {
              url: reader.result as string,
              mediaType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && mediaList.length === 0 && !pollQuestion.trim() && !lifeEventTitle.trim()) {
      return;
    }
    setSubmitting(true);
    try {
      await mutateApi("/api/posts", {
        action: "create_post",
        content,
        audience,
        excludedUserIds: audience === "FRIENDS_EXCEPT" ? excludedIds : [],
        allowedUserIds: audience === "SPECIFIC_FRIENDS" ? allowedIds : [],
        backgroundPreset: mediaList.length === 0 ? bgPreset : null,
        feelingActivity: feeling || null,
        checkInLocation: location || null,
        taggedUserIds: taggedIds,
        mediaUrls: mediaList,
        linkUrl: linkUrl.trim() || undefined,
        pollQuestion: showPoll ? pollQuestion.trim() : undefined,
        pollOptions: showPoll
          ? pollOptionsText
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
        lifeEvent:
          composerPresetMode === "LIFE_EVENT" && lifeEventTitle.trim()
            ? { title: lifeEventTitle.trim(), icon: "Sparkles" }
            : null,
        groupId: groupId || null,
      });
      setContent("");
      setMediaList([]);
      setLinkUrl("");
      setPollQuestion("");
      setLifeEventTitle("");
      setComposerOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={handleSubmit}
        className="fb-card max-h-[90vh] w-full max-w-[540px] overflow-y-auto p-4 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between border-b border-[var(--fb-divider)] pb-3">
          <h3 className="text-lg font-bold">
            {composerPresetMode === "LIFE_EVENT" ? "Create Life Event" : "Create post"}
          </h3>
          <button
            type="button"
            onClick={() => setComposerOpen(false)}
            className="fb-input cursor-pointer rounded-full p-1.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 flex items-center gap-3">
          <img
            src={viewer.avatarUrl}
            alt={viewer.displayName}
            className="h-10 w-10 rounded-full object-cover"
          />
          <div>
            <div className="text-sm font-semibold">{viewer.displayName}</div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="fb-input inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
                {audienceIcon}
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as AudienceVisibility)}
                  className="bg-transparent outline-none"
                >
                  <option value="PUBLIC">Public</option>
                  <option value="FRIENDS">Friends</option>
                  <option value="FRIENDS_EXCEPT">Friends except...</option>
                  <option value="SPECIFIC_FRIENDS">Specific friends</option>
                  <option value="ONLY_ME">Only me</option>
                </select>
              </span>
              {(data?.groups ?? []).length > 0 && (
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="fb-input rounded-md px-2 py-0.5 text-xs outline-none"
                >
                  <option value="">Personal Feed</option>
                  {(data?.groups ?? []).map((g) => (
                    <option key={g.id} value={g.id}>
                      Group: {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Granular Audience Friend Picker */}
        {(audience === "FRIENDS_EXCEPT" || audience === "SPECIFIC_FRIENDS") && (
          <div className="fb-input mb-3 rounded-lg p-2.5 text-xs">
            <p className="mb-1.5 font-semibold">
              {audience === "FRIENDS_EXCEPT"
                ? "Select friends to exclude:"
                : "Select specific friends who can view:"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {profiles.map((p) => {
                const list = audience === "FRIENDS_EXCEPT" ? excludedIds : allowedIds;
                const selected = list.includes(p.userId);
                return (
                  <button
                    key={p.userId}
                    type="button"
                    onClick={() => {
                      const updater = (prev: string[]) =>
                        prev.includes(p.userId)
                          ? prev.filter((id) => id !== p.userId)
                          : [...prev, p.userId];
                      if (audience === "FRIENDS_EXCEPT") setExcludedIds(updater);
                      else setAllowedIds(updater);
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-1 ${
                      selected ? "bg-[#1877F2] text-white" : "fb-card"
                    }`}
                  >
                    {p.displayName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {composerPresetMode === "LIFE_EVENT" && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#1877F2]/30 bg-[#1877F2]/10 p-2.5 text-sm">
            <CalendarHeart className="h-5 w-5 text-[#1877F2]" />
            <input
              type="text"
              value={lifeEventTitle}
              onChange={(e) => setLifeEventTitle(e.target.value)}
              placeholder="Life event milestone (e.g., Started a new role)"
              className="w-full bg-transparent font-medium outline-none"
            />
          </div>
        )}

        {/* Textarea with Optional Gradient Backdrop */}
        <div
          className={`rounded-xl p-3 ${bgPreset && mediaList.length === 0 ? "flex min-h-[150px] items-center justify-center text-center text-white" : ""}`}
          style={bgPreset && mediaList.length === 0 ? { background: bgPreset } : undefined}
        >
          <textarea
            rows={bgPreset && mediaList.length === 0 ? 3 : 4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What's on your mind, ${viewer.firstName}?`}
            className={`w-full resize-none bg-transparent outline-none ${
              bgPreset && mediaList.length === 0
                ? "text-center text-lg font-bold placeholder-white/80"
                : "text-[15px]"
            }`}
          />
        </div>

        {/* Gradient Preset Selector */}
        {mediaList.length === 0 && (
          <div className="my-2.5 flex items-center gap-2">
            <span className="text-xs text-[var(--fb-text-secondary)]">Backdrop:</span>
            {BG_PRESETS.map((preset, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setBgPreset(preset)}
                className={`h-6 w-6 cursor-pointer rounded-md border border-[var(--fb-divider)] ${
                  bgPreset === preset ? "ring-2 ring-[#1877F2]" : ""
                }`}
                style={{ background: preset ?? "var(--fb-card)" }}
              />
            ))}
          </div>
        )}

        {/* Media Attachments */}
        {mediaList.length > 0 && (
          <div className="mb-3 grid grid-cols-3 gap-2">
            {mediaList.map((m, idx) => (
              <div key={idx} className="relative overflow-hidden rounded-lg border border-[var(--fb-divider)]">
                <img src={m.url} alt="Upload preview" className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setMediaList((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Poll Builder */}
        {showPoll && (
          <div className="fb-input mb-3 space-y-2 rounded-lg p-3 text-xs">
            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Ask a poll question..."
              className="fb-card w-full rounded px-2.5 py-1.5 text-sm outline-none"
            />
            <textarea
              rows={2}
              value={pollOptionsText}
              onChange={(e) => setPollOptionsText(e.target.value)}
              placeholder="One option per line"
              className="fb-card w-full rounded p-2 text-xs outline-none"
            />
          </div>
        )}

        {/* Extra Metadata Tools */}
        <div className="space-y-2 rounded-lg border border-[var(--fb-divider)] p-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <label className="fb-input flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 font-semibold">
              <ImagePlus className="h-4 w-4 text-[#45BD62]" />
              <span>Upload Photo/Video</span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowPoll((v) => !v)}
              className="fb-input flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 font-semibold"
            >
              <BarChart3 className="h-4 w-4 text-[#1877F2]" /> Poll
            </button>
          </div>

          <div className="flex gap-1.5">
            <input
              type="url"
              value={mediaInput}
              onChange={(e) => setMediaInput(e.target.value)}
              placeholder="Paste image/GIF URL..."
              className="fb-input flex-1 rounded px-2.5 py-1.5 outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!mediaInput.trim()) return;
                setMediaList((prev) => [
                  ...prev,
                  {
                    url: mediaInput.trim(),
                    mediaType: mediaInput.includes(".gif") ? "GIF" : "IMAGE",
                  },
                ]);
                setMediaInput("");
              }}
              className="cursor-pointer rounded bg-[#1877F2] px-3 font-semibold text-white"
            >
              Add
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div className="fb-input flex items-center gap-1.5 rounded px-2 py-1">
              <Smile className="h-3.5 w-3.5 text-[#F7B928]" />
              <select
                value={feeling}
                onChange={(e) => setFeeling(e.target.value)}
                className="w-full bg-transparent outline-none"
              >
                <option value="">Feeling / Activity</option>
                {FEELINGS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div className="fb-input flex items-center gap-1.5 rounded px-2 py-1">
              <MapPin className="h-3.5 w-3.5 text-[#F3425F]" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Check in location"
                className="w-full bg-transparent outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div className="fb-input flex items-center gap-1.5 rounded px-2 py-1">
              <Link2 className="h-3.5 w-3.5 text-[#1877F2]" />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="Link preview URL"
                className="w-full bg-transparent outline-none"
              />
            </div>
            <div className="fb-input flex items-center gap-1.5 rounded px-2 py-1">
              <UserPlus className="h-3.5 w-3.5 text-[#1877F2]" />
              <select
                value=""
                onChange={(e) => {
                  const val = e.target.value;
                  if (val && !taggedIds.includes(val)) {
                    setTaggedIds((prev) => [...prev, val]);
                  }
                }}
                className="w-full bg-transparent outline-none"
              >
                <option value="">Tag friends ({taggedIds.length})</option>
                {profiles.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-3 w-full cursor-pointer rounded-lg bg-[#1877F2] py-2.5 text-sm font-semibold text-white hover:bg-[#166FE5] disabled:opacity-60"
        >
          {submitting ? "Posting..." : "Post"}
        </button>
      </form>
    </div>
  );
}
