"use client";

import React, { useState } from "react";
import { Check, MessageCircle, UserCheck, UserPlus, Users, X } from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import type { FriendTier } from "@/types/social";

export function FriendsView() {
  const { data, mutateApi, openProfile, messageUser } = useFaceback();
  const [tab, setTab] = useState<"REQUESTS" | "SUGGESTIONS" | "ALL" | "LISTS">("REQUESTS");
  const [tierFilter, setTierFilter] = useState<FriendTier | "ALL">("ALL");

  const viewerId = data?.viewer.userId;
  const others = (data?.profiles ?? []).filter((p) => p.userId !== viewerId);

  const requests = others.filter((p) => p.friendshipStatus === "PENDING_RECEIVED");
  const suggestions = others.filter(
    (p) => p.friendshipStatus === "NONE" || p.friendshipStatus === "PENDING_SENT"
  );
  const allFriends = others.filter((p) => p.friendshipStatus === "ACCEPTED");
  const filteredByList =
    tierFilter === "ALL"
      ? allFriends
      : allFriends.filter((f) => f.friendTier === tierFilter);

  return (
    <div className="mx-auto max-w-[980px] space-y-4 pb-16">
      <div className="fb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Users className="h-6 w-6 text-[#1877F2]" /> Friends
          </h1>
          <p className="text-xs text-[var(--fb-text-secondary)]">
            Manage friend requests, mutual suggestions, and custom Close Friends / Acquaintances lists.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-sm font-semibold">
          {(
            [
              ["REQUESTS", `Requests (${requests.length})`],
              ["SUGGESTIONS", "People You May Know"],
              ["ALL", `All Friends (${allFriends.length})`],
              ["LISTS", "Custom Lists"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 ${
                tab === id ? "bg-[#1877F2] text-white" : "fb-input"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "REQUESTS" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {requests.length === 0 ? (
            <div className="fb-card col-span-full p-8 text-center text-sm text-[var(--fb-text-secondary)]">
              No pending friend requests right now.
            </div>
          ) : (
            requests.map((p) => (
              <div key={p.userId} className="fb-card overflow-hidden">
                <img
                  src={p.avatarUrl}
                  alt={p.displayName}
                  onClick={() => openProfile(p.userId)}
                  className="h-44 w-full cursor-pointer object-cover"
                />
                <div className="space-y-2 p-3">
                  <div className="font-bold">{p.displayName}</div>
                  <div className="text-xs text-[var(--fb-text-secondary)]">
                    {p.mutualFriendCount || 1} mutual friends • {p.currentCity || "Faceback"}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void mutateApi("/api/friends", {
                          action: "accept_request",
                          targetUserId: p.userId,
                        })
                      }
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#1877F2] py-2 text-xs font-semibold text-white"
                    >
                      <Check className="h-4 w-4" /> Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void mutateApi("/api/friends", {
                          action: "decline_request",
                          targetUserId: p.userId,
                        })
                      }
                      className="fb-input flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold"
                    >
                      <X className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "SUGGESTIONS" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {suggestions.map((p) => (
            <div key={p.userId} className="fb-card overflow-hidden">
              <img
                src={p.avatarUrl}
                alt={p.displayName}
                onClick={() => openProfile(p.userId)}
                className="h-44 w-full cursor-pointer object-cover"
              />
              <div className="space-y-2 p-3">
                <div className="font-bold">{p.displayName}</div>
                <div className="text-xs text-[var(--fb-text-secondary)]">
                  {p.mutualFriendCount || 0} mutual friends • {p.hobbies.slice(0, 2).join(", ") || p.currentCity}
                </div>
                {p.friendshipStatus === "PENDING_SENT" ? (
                  <button
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/friends", {
                        action: "cancel_request",
                        targetUserId: p.userId,
                      })
                    }
                    className="fb-input w-full cursor-pointer rounded-lg py-2 text-xs font-semibold"
                  >
                    Cancel Request
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/friends", {
                        action: "send_request",
                        targetUserId: p.userId,
                      })
                    }
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1877F2]/15 py-2 text-xs font-semibold text-[#1877F2]"
                  >
                    <UserPlus className="h-4 w-4" /> Add Friend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {(tab === "ALL" || tab === "LISTS") && (
        <div className="space-y-3">
          {tab === "LISTS" && (
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              {(["ALL", "CLOSE_FRIEND", "ACQUAINTANCE", "RESTRICTED", "STANDARD"] as const).map(
                (tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 ${
                      tierFilter === tier ? "bg-[#1877F2] text-white" : "fb-card"
                    }`}
                  >
                    {tier.replace("_", " ")}
                  </button>
                )
              )}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredByList.map((p) => (
              <div key={p.userId} className="fb-card flex items-center justify-between gap-3 p-3">
                <button
                  type="button"
                  onClick={() => openProfile(p.userId)}
                  className="flex cursor-pointer items-center gap-3 text-left"
                >
                  <img src={p.avatarUrl} alt={p.displayName} className="h-14 w-14 rounded-lg object-cover" />
                  <div>
                    <div className="flex items-center gap-1.5 font-bold">
                      {p.displayName}
                      <UserCheck className="h-3.5 w-3.5 text-[#1877F2]" />
                    </div>
                    <div className="text-xs text-[var(--fb-text-secondary)]">
                      List: {p.friendTier?.replace("_", " ")} • {p.currentCity}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1.5">
                  <select
                    value={p.friendTier}
                    onChange={(e) =>
                      void mutateApi("/api/friends", {
                        action: "set_tier",
                        targetUserId: p.userId,
                        tier: e.target.value,
                      })
                    }
                    className="fb-input rounded px-2 py-1 text-xs outline-none"
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="CLOSE_FRIEND">Close Friends</option>
                    <option value="ACQUAINTANCE">Acquaintances</option>
                    <option value="RESTRICTED">Restricted</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void messageUser(p.userId)}
                    className="fb-input cursor-pointer rounded-full p-2"
                    title="Message"
                  >
                    <MessageCircle className="h-4 w-4 text-[#1877F2]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
