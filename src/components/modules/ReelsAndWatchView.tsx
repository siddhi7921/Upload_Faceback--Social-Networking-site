"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Flame,
  Gamepad2,
  MessageCircle,
  Music,
  Plus,
  Radio,
  Send,
  Share2,
  ThumbsUp,
  Tv,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import { getReactionMeta, ReactionDock } from "@/components/ui/ReactionIcons";
import type { ReactionType, ReelItem } from "@/types/social";

export function ReelsView() {
  const { data, mutateApi, openProfile } = useFaceback();
  const reels = data?.reels ?? [];
  const viewerId = data?.viewer.userId ?? "";

  const [muted, setMuted] = useState(true);
  const [drawerReelId, setDrawerReelId] = useState<string | null>(null);
  const [dockReelId, setDockReelId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [videoUrl, setVideoUrl] = useState(
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
  );
  const [audioTrack, setAudioTrack] = useState("Midnight Synth • Studio Mix");

  const activeDrawerReel: ReelItem | null =
    reels.find((r) => r.id === drawerReelId) ?? null;

  return (
    <div className="mx-auto max-w-[520px] space-y-4 pb-16">
      <div className="fb-card flex items-center justify-between p-3">
        <div className="flex items-center gap-2 font-bold">
          <Tv className="h-5 w-5 text-[#F33E58]" /> Reels
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="fb-input cursor-pointer rounded-full p-2"
            title={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex cursor-pointer items-center gap-1 rounded-full bg-[#1877F2] px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Create Reel
          </button>
        </div>
      </div>

      {/* Vertical Scroll-Snap Player */}
      <div className="h-[74vh] snap-y snap-mandatory space-y-4 overflow-y-auto pr-1">
        {reels.map((reel) => {
          const viewerReaction = reel.reactions[viewerId];
          const meta = getReactionMeta(viewerReaction);
          return (
            <div
              key={reel.id}
              className="relative flex h-[72vh] snap-start items-end overflow-hidden rounded-2xl bg-black text-white shadow-xl"
            >
              <video
                src={reel.videoUrl}
                poster={reel.posterUrl}
                autoPlay
                loop
                muted={muted}
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />

              {/* Bottom Left Creator & Caption */}
              <div className="relative z-10 flex-1 space-y-2 p-4 pr-16">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openProfile(reel.authorId)}
                    className="flex cursor-pointer items-center gap-2"
                  >
                    <img
                      src={reel.authorAvatar}
                      alt={reel.authorName}
                      className="h-10 w-10 rounded-full border-2 border-white object-cover"
                    />
                    <span className="font-bold">{reel.authorName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/friends", {
                        action: "toggle_follow",
                        targetUserId: reel.authorId,
                      })
                    }
                    className="cursor-pointer rounded-md border border-white/60 px-2.5 py-0.5 text-xs font-semibold hover:bg-white/20"
                  >
                    {reel.isFollowingAuthor ? "Following" : "Follow"}
                  </button>
                </div>
                <p className="text-sm">{reel.caption}</p>
                <div className="flex items-center gap-1.5 text-xs text-white/80">
                  <Music className="h-3.5 w-3.5" /> {reel.audioTrack}
                </div>
              </div>

              {/* Right Action Column */}
              <div
                className="relative z-10 flex flex-col items-center gap-4 p-4"
                onMouseLeave={() => setDockReelId(null)}
              >
                <div className="relative">
                  <ReactionDock
                    visible={dockReelId === reel.id}
                    onSelect={(type: ReactionType) => {
                      setDockReelId(null);
                      void mutateApi("/api/social-hub", {
                        action: "react_reel",
                        reelId: reel.id,
                        reactionType: type,
                      });
                    }}
                  />
                  <button
                    type="button"
                    onMouseEnter={() => setDockReelId(reel.id)}
                    onClick={() =>
                      void mutateApi("/api/social-hub", {
                        action: "react_reel",
                        reelId: reel.id,
                        reactionType: viewerReaction ?? "LOVE",
                      })
                    }
                    className="flex cursor-pointer flex-col items-center gap-1"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                      {viewerReaction ? meta.emoji : <ThumbsUp className="h-5 w-5" />}
                    </span>
                    <span className="text-xs font-semibold">
                      {Object.keys(reel.reactions).length}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerReelId(reel.id)}
                  className="flex cursor-pointer flex-col items-center gap-1"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold">{reel.comments.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void navigator.clipboard?.writeText(
                      `${window.location.origin}/?reel=${reel.id}`
                    )
                  }
                  className="flex cursor-pointer flex-col items-center gap-1"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                    <Share2 className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold">{reel.shareCount}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comments Slide-Up Drawer */}
      {activeDrawerReel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
          <div className="fb-card w-full max-w-[440px] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h4 className="font-bold">Reel Comments ({activeDrawerReel.comments.length})</h4>
              <button
                type="button"
                onClick={() => setDrawerReelId(null)}
                className="fb-input rounded-full p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto text-sm">
              {activeDrawerReel.comments.map((c) => (
                <div key={c.id} className="fb-input rounded-xl p-2.5">
                  <div className="text-xs font-bold">{c.authorName}</div>
                  <div>{c.content}</div>
                </div>
              ))}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                await mutateApi("/api/social-hub", {
                  action: "comment_reel",
                  reelId: activeDrawerReel.id,
                  content: commentText.trim(),
                });
                setCommentText("");
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="fb-input flex-1 rounded-full px-3.5 py-2 text-sm outline-none"
              />
              <button
                type="submit"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#1877F2] text-white"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Reel Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await mutateApi("/api/social-hub", {
                action: "create_reel",
                videoUrl,
                caption,
                audioTrack,
              });
              setCaption("");
              setCreateOpen(false);
            }}
            className="fb-card w-full max-w-[420px] space-y-3 p-5 text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h3 className="font-bold">Upload Reel</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="fb-input rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Video MP4 URL"
              required
              className="fb-input w-full rounded-lg px-3 py-2 outline-none"
            />
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption & hashtags..."
              required
              className="fb-input w-full rounded-lg p-2.5 outline-none"
            />
            <input
              type="text"
              value={audioTrack}
              onChange={(e) => setAudioTrack(e.target.value)}
              placeholder="Audio track credit"
              className="fb-input w-full rounded-lg px-3 py-2 outline-none"
            />
            <button type="submit" className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2 font-semibold text-white">
              Publish Reel
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function WatchView() {
  const [liveComments, setLiveComments] = useState([
    "Aanya: Loving the live system architecture breakdown!",
    "Rohan: Cursor pagination keeps feed latency super low.",
  ]);
  const [tickerInput, setTickerInput] = useState("");

  useEffect(() => {
    const id = setInterval(() => {
      setLiveComments((prev) => [
        ...prev.slice(-8),
        `Priya Nair: Watching live from Bengaluru 👋 (${new Date().toLocaleTimeString()})`,
      ]);
    }, 9000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mx-auto max-w-[920px] space-y-4 pb-16">
      <div className="fb-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--fb-divider)] p-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#E41E3F] px-2 py-0.5 text-xs font-bold text-white">
              <Radio className="h-3.5 w-3.5" /> LIVE
            </span>
            <h2 className="font-bold">Faceback Engineering Live: Realtime Feeds at Scale</h2>
          </div>
          <span className="text-xs text-[var(--fb-text-secondary)]">1,284 watching</span>
        </div>

        <div className="grid lg:grid-cols-[1fr_300px]">
          <video
            src="https://www.w3schools.com/html/mov_bbb.mp4"
            controls
            autoPlay
            muted
            loop
            className="h-[340px] w-full bg-black object-cover"
          />
          <div className="flex h-[340px] flex-col border-l border-[var(--fb-divider)] p-3">
            <div className="mb-2 text-xs font-bold uppercase text-[var(--fb-text-secondary)]">
              Live Comment Ticker
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto text-xs">
              {liveComments.map((line, i) => (
                <div key={i} className="fb-input rounded-lg p-2">
                  {line}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tickerInput.trim()) return;
                setLiveComments((prev) => [...prev, `You: ${tickerInput.trim()}`]);
                setTickerInput("");
              }}
              className="mt-2 flex gap-1.5"
            >
              <input
                type="text"
                value={tickerInput}
                onChange={(e) => setTickerInput(e.target.value)}
                placeholder="Say something live..."
                className="fb-input flex-1 rounded-full px-3 py-1.5 text-xs outline-none"
              />
              <button type="submit" className="cursor-pointer rounded-full bg-[#1877F2] px-3 text-xs font-semibold text-white">
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GamingView() {
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(14);
  const [activeCell, setActiveCell] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (!playing) return;
    if (timeLeft <= 0) {
      setPlaying(false);
      setBestScore((b) => Math.max(b, score));
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [playing, timeLeft, score]);

  return (
    <div className="mx-auto grid max-w-[980px] gap-4 pb-16 lg:grid-cols-[1fr_320px]">
      <div className="fb-card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Gamepad2 className="h-6 w-6 text-[#1877F2]" /> Faceback Arcade: Reflex Grid
            </h1>
            <p className="text-xs text-[var(--fb-text-secondary)]">
              Hit as many glowing targets as possible in 15 seconds!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setScore(0);
              setTimeLeft(15);
              setPlaying(true);
              setActiveCell(Math.floor(Math.random() * 9));
            }}
            className="cursor-pointer rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-semibold text-white"
          >
            {playing ? `Playing (${timeLeft}s)` : "Start Game"}
          </button>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold">
          <span>Score: {score}</span>
          <span className="text-[var(--fb-text-secondary)]">Time: {timeLeft}s</span>
          <span className="text-amber-500">Your Best: {bestScore}</span>
        </div>

        <div className="grid max-w-[360px] grid-cols-3 gap-2.5">
          {Array.from({ length: 9 }).map((_, idx) => {
            const lit = playing && idx === activeCell;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (!playing || idx !== activeCell) return;
                  setScore((s) => s + 1);
                  setActiveCell(Math.floor(Math.random() * 9));
                }}
                className={`flex h-24 cursor-pointer items-center justify-center rounded-xl border transition-all ${
                  lit
                    ? "border-[#1877F2] bg-[#1877F2] text-white shadow-lg scale-[1.03]"
                    : "fb-input border-[var(--fb-divider)]"
                }`}
              >
                {lit && <Flame className="h-8 w-8" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="fb-card space-y-3 p-4">
        <h3 className="flex items-center gap-2 font-bold">
          <Award className="h-5 w-5 text-amber-500" /> Friends Leaderboard
        </h3>
        <div className="space-y-2 text-sm">
          {[
            { name: "Liam Brooks", pts: 28 },
            { name: "Siddhinath Chakraborty", pts: Math.max(22, bestScore) },
            { name: "Aanya Sen", pts: 19 },
            { name: "Rohan Verma", pts: 15 },
          ]
            .sort((a, b) => b.pts - a.pts)
            .map((row, idx) => (
              <div
                key={row.name}
                className="fb-input flex items-center justify-between rounded-lg px-3 py-2"
              >
                <span className="font-medium">
                  #{idx + 1} {row.name}
                </span>
                <span className="font-bold text-[#1877F2]">{row.pts} pts</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
