"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ReactionType } from "@/types/social";

export interface ReactionMeta {
  type: ReactionType;
  label: string;
  emoji: string;
  color: string;
  bg: string;
}

export const REACTION_LIST: ReactionMeta[] = [
  { type: "LIKE", label: "Like", emoji: "👍", color: "#1877F2", bg: "bg-[#1877F2]" },
  { type: "LOVE", label: "Love", emoji: "❤️", color: "#F33E58", bg: "bg-[#F33E58]" },
  { type: "CARE", label: "Care", emoji: "🤗", color: "#F7B125", bg: "bg-[#F7B125]" },
  { type: "HAHA", label: "Haha", emoji: "😂", color: "#F7B125", bg: "bg-[#F7B125]" },
  { type: "WOW", label: "Wow", emoji: "😮", color: "#F7B125", bg: "bg-[#F7B125]" },
  { type: "SAD", label: "Sad", emoji: "😢", color: "#F7B125", bg: "bg-[#F7B125]" },
  { type: "ANGRY", label: "Angry", emoji: "😡", color: "#E9710F", bg: "bg-[#E9710F]" },
];

export function getReactionMeta(type: ReactionType | null | undefined): ReactionMeta {
  return REACTION_LIST.find((r) => r.type === type) ?? REACTION_LIST[0];
}

export function ReactionDock({
  visible,
  onSelect,
}: {
  visible: boolean;
  onSelect: (type: ReactionType) => void;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.95 }}
          transition={{ duration: 0.16 }}
          className="fb-card absolute -top-13 left-0 z-30 flex items-center gap-1.5 rounded-full px-2.5 py-1.5 shadow-xl"
        >
          {REACTION_LIST.map((r) => (
            <motion.button
              key={r.type}
              type="button"
              whileHover={{ scale: 1.38, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(r.type);
              }}
              title={r.label}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-2xl transition-transform"
            >
              {r.emoji}
            </motion.button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TopReactionBadges({
  reactions,
  onClickSummary,
}: {
  reactions: Record<string, ReactionType>;
  onClickSummary?: () => void;
}) {
  const entries = Object.entries(reactions);
  if (entries.length === 0) return null;

  const counts = new Map<ReactionType, number>();
  for (const [, type] of entries) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  const top3 = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <button
      type="button"
      onClick={onClickSummary}
      className="flex cursor-pointer items-center gap-1.5 text-[13px] text-[var(--fb-text-secondary)] hover:underline"
    >
      <span className="flex items-center -space-x-1">
        {top3.map(([type]) => {
          const meta = getReactionMeta(type);
          return (
            <span
              key={type}
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] ring-2 ring-[var(--fb-card)] ${meta.bg}`}
            >
              {meta.emoji}
            </span>
          );
        })}
      </span>
      <span>{entries.length}</span>
    </button>
  );
}
