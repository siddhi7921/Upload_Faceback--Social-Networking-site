"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Check,
  FileText,
  Flag,
  Globe,
  Lock,
  Plus,
  ShieldCheck,
  Star,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import { PostCard } from "@/components/feed/PostCard";
import { PostComposerTrigger } from "@/components/feed/PostComposer";

export function GroupsView() {
  const { data, mutateApi } = useFaceback();
  const groups = data?.groups ?? [];
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? "");
  const [dirFilter, setDirFilter] = useState<"FEED" | "DISCOVER" | "YOURS">("FEED");
  const [hubTab, setHubTab] = useState<"DISCUSSION" | "FEATURED" | "PEOPLE" | "EVENTS" | "FILES">(
    "DISCUSSION"
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");
  const [visibility, setVisibility] = useState<"VISIBLE" | "HIDDEN">("VISIBLE");

  const activeGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;
  const groupPosts = (data?.posts ?? []).filter((p) => p.groupId === activeGroup?.id);

  const visibleDirectory = groups.filter((g) => {
    if (dirFilter === "YOURS") return g.viewerStatus === "APPROVED";
    if (dirFilter === "DISCOVER") return g.viewerStatus === "NONE";
    return true;
  });

  return (
    <div className="mx-auto max-w-[1100px] space-y-4 pb-16">
      {/* Directory Header */}
      <div className="fb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-[#1877F2]" />
          <h1 className="text-xl font-bold">Groups</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {(["FEED", "DISCOVER", "YOURS"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDirFilter(t)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 ${
                dirFilter === t ? "bg-[#1877F2] text-white" : "fb-input"
              }`}
            >
              {t === "FEED" ? "Your Feed" : t === "DISCOVER" ? "Discover" : "Your Groups"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex cursor-pointer items-center gap-1 rounded-full bg-[#1877F2]/15 px-3.5 py-1.5 text-[#1877F2]"
          >
            <Plus className="h-4 w-4" /> Create Group
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {/* Group Switcher */}
        <aside className="fb-card h-fit space-y-1.5 p-3">
          {visibleDirectory.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGroupId(g.id)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left text-sm ${
                g.id === activeGroup?.id ? "bg-[#1877F2]/12 font-bold" : "fb-hover"
              }`}
            >
              <img src={g.coverUrl} alt={g.name} className="h-11 w-11 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <div className="truncate">{g.name}</div>
                <div className="text-xs text-[var(--fb-text-secondary)]">
                  {g.privacy} • {g.memberCount} members
                </div>
              </div>
            </button>
          ))}
        </aside>

        {/* Active Group Hub */}
        {activeGroup && (
          <div className="space-y-4">
            <div className="fb-card overflow-hidden">
              <img
                src={activeGroup.coverUrl}
                alt={activeGroup.name}
                className="h-48 w-full object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <h2 className="text-2xl font-extrabold">{activeGroup.name}</h2>
                  <p className="flex items-center gap-1.5 text-xs text-[var(--fb-text-secondary)]">
                    {activeGroup.privacy === "PUBLIC" ? (
                      <Globe className="h-3.5 w-3.5" />
                    ) : (
                      <Lock className="h-3.5 w-3.5" />
                    )}
                    {activeGroup.privacy} Group • {activeGroup.memberCount.toLocaleString()} members
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void mutateApi("/api/social-hub", {
                      action: "join_group",
                      groupId: activeGroup.id,
                    })
                  }
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                    activeGroup.viewerStatus === "APPROVED"
                      ? "fb-input"
                      : "bg-[#1877F2] text-white"
                  }`}
                >
                  <UserPlus className="h-4 w-4" />
                  {activeGroup.viewerStatus === "APPROVED"
                    ? "Joined"
                    : activeGroup.viewerStatus === "PENDING"
                    ? "Requested"
                    : "Join Group"}
                </button>
              </div>

              <div className="flex gap-1 border-t border-[var(--fb-divider)] px-4 text-sm font-semibold">
                {(["DISCUSSION", "FEATURED", "PEOPLE", "EVENTS", "FILES"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setHubTab(t)}
                    className={`relative cursor-pointer px-3 py-2.5 ${
                      hubTab === t ? "text-[#1877F2]" : "fb-hover text-[var(--fb-text-secondary)]"
                    }`}
                  >
                    {t.charAt(0) + t.slice(1).toLowerCase()}
                    {hubTab === t && (
                      <span className="absolute right-1 bottom-0 left-1 h-[3px] rounded-t bg-[#1877F2]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {hubTab === "DISCUSSION" && (
              <div className="grid gap-4 md:grid-cols-[1fr_280px]">
                <div className="space-y-4">
                  <PostComposerTrigger groupId={activeGroup.id} />
                  {groupPosts.length === 0 ? (
                    <div className="fb-card p-6 text-center text-sm text-[var(--fb-text-secondary)]">
                      No group posts yet. Start the conversation above!
                    </div>
                  ) : (
                    groupPosts.map((p) => <PostCard key={p.id} post={p} />)
                  )}
                </div>

                <aside className="fb-card h-fit space-y-3 p-4 text-xs">
                  <h4 className="text-sm font-bold">About &amp; Rules</h4>
                  <p className="text-[var(--fb-text-secondary)]">{activeGroup.description}</p>
                  <div className="space-y-1.5 border-t border-[var(--fb-divider)] pt-2">
                    {activeGroup.rules.map((r, i) => (
                      <div key={i} className="font-medium">
                        {i + 1}. {r}
                      </div>
                    ))}
                  </div>
                  {activeGroup.flaggedKeywords.length > 0 && (
                    <div className="flex items-start gap-1.5 rounded-lg bg-amber-500/10 p-2 text-amber-600">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>
                        Auto-Moderation active for: {activeGroup.flaggedKeywords.join(", ")}
                      </span>
                    </div>
                  )}
                </aside>
              </div>
            )}

            {hubTab === "FEATURED" && (
              <div className="fb-card p-4 text-sm">
                <h4 className="mb-2 font-bold">Pinned Announcements</h4>
                {groupPosts.slice(0, 2).map((p) => (
                  <div key={p.id} className="border-b border-[var(--fb-divider)] py-2 last:border-0">
                    <strong>{p.authorName}:</strong> {p.content}
                  </div>
                ))}
              </div>
            )}

            {hubTab === "PEOPLE" && (
              <div className="fb-card space-y-4 p-4 text-sm">
                {activeGroup.viewerRole === "ADMIN" &&
                  activeGroup.members.some((m) => m.status === "PENDING") && (
                    <div className="rounded-xl border border-[#1877F2]/30 bg-[#1877F2]/10 p-3">
                      <div className="mb-2 flex items-center gap-1.5 font-bold text-[#1877F2]">
                        <ShieldCheck className="h-4 w-4" /> Member Approval Queue
                      </div>
                      {activeGroup.members
                        .filter((m) => m.status === "PENDING")
                        .map((m) => (
                          <div key={m.userId} className="flex items-center justify-between py-1">
                            <span>{m.name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                void mutateApi("/api/social-hub", {
                                  action: "approve_group_member",
                                  groupId: activeGroup.id,
                                  targetUserId: m.userId,
                                })
                              }
                              className="flex cursor-pointer items-center gap-1 rounded bg-[#1877F2] px-3 py-1 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                          </div>
                        ))}
                    </div>
                  )}

                <div className="space-y-2">
                  {activeGroup.members
                    .filter((m) => m.status === "APPROVED")
                    .map((m) => (
                      <div key={m.userId} className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img src={m.avatar} alt={m.name} className="h-9 w-9 rounded-full object-cover" />
                          <span className="font-semibold">{m.name}</span>
                        </div>
                        <span className="fb-input rounded-full px-2.5 py-0.5 text-xs font-semibold">
                          {m.role.replace("_", " ")}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {hubTab === "EVENTS" && (
              <div className="fb-card space-y-2 p-4 text-sm">
                {activeGroup.events.length === 0 ? (
                  <p className="text-[var(--fb-text-secondary)]">No scheduled group events.</p>
                ) : (
                  activeGroup.events.map((ev) => (
                    <div key={ev.id} className="fb-input rounded-lg p-3">
                      <div className="font-bold">{ev.title}</div>
                      <div className="text-xs text-[var(--fb-text-secondary)]">
                        {ev.date} • {ev.location}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {hubTab === "FILES" && (
              <div className="fb-card space-y-2 p-4 text-sm">
                {activeGroup.files.length === 0 ? (
                  <p className="text-[var(--fb-text-secondary)]">No shared files yet.</p>
                ) : (
                  activeGroup.files.map((f) => (
                    <div key={f.id} className="fb-input flex items-center justify-between rounded-lg p-3">
                      <span className="flex items-center gap-2 font-semibold">
                        <FileText className="h-4 w-4 text-[#1877F2]" /> {f.name}
                      </span>
                      <span className="text-xs text-[var(--fb-text-secondary)]">
                        {f.size} • {f.uploadedBy}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await mutateApi("/api/social-hub", {
                action: "create_group",
                name,
                description,
                privacy,
                visibility,
              });
              setName("");
              setDescription("");
              setCreateOpen(false);
            }}
            className="fb-card w-full max-w-[420px] space-y-3 p-5 text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h3 className="font-bold">Create Group</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="fb-input rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Group Name" required className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Group Description" className="fb-input w-full rounded-lg p-2.5 outline-none" />
            <div className="grid grid-cols-2 gap-2">
              <select value={privacy} onChange={(e) => setPrivacy(e.target.value as "PUBLIC" | "PRIVATE")} className="fb-input rounded-lg px-2 py-2 outline-none">
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
              </select>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value as "VISIBLE" | "HIDDEN")} className="fb-input rounded-lg px-2 py-2 outline-none">
                <option value="VISIBLE">Visible</option>
                <option value="HIDDEN">Hidden</option>
              </select>
            </div>
            <button type="submit" className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2 font-semibold text-white">
              Create Group
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function PagesView() {
  const { data, mutateApi } = useFaceback();
  const pages = data?.pages ?? [];
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Software & AI");
  const [bio, setBio] = useState("");

  return (
    <div className="mx-auto max-w-[980px] space-y-4 pb-16">
      <div className="fb-card flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <Flag className="h-6 w-6 text-[#1877F2]" />
          <h1 className="text-xl font-bold">Pages &amp; Creator Profiles</h1>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1877F2] px-3.5 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create Page
        </button>
      </div>

      {pages.map((pg) => {
        const actingNow = data?.actingAsPageId === pg.id;
        return (
          <div key={pg.id} className="fb-card overflow-hidden">
            <img src={pg.coverUrl} alt={pg.name} className="h-44 w-full object-cover" />
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={pg.avatarUrl} alt={pg.name} className="h-14 w-14 rounded-full object-cover" />
                  <div>
                    <h2 className="text-xl font-bold">{pg.name}</h2>
                    <div className="text-xs text-[var(--fb-text-secondary)]">
                      {pg.category} • {pg.followerCount.toLocaleString()} followers •{" "}
                      {pg.likeCount.toLocaleString()} likes
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/social-hub", {
                        action: "toggle_follow_page",
                        pageId: pg.id,
                      })
                    }
                    className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold ${
                      pg.isFollowing ? "fb-input" : "bg-[#1877F2] text-white"
                    }`}
                  >
                    {pg.isFollowing ? "Following" : "Follow"}
                  </button>
                  {pg.ownerId === data?.viewer.userId && (
                    <button
                      type="button"
                      onClick={() =>
                        void mutateApi("/api/auth", {
                          action: "switch_identity",
                          pageId: actingNow ? null : pg.id,
                        })
                      }
                      className="cursor-pointer rounded-lg bg-[#1877F2]/15 px-4 py-2 text-xs font-semibold text-[#1877F2]"
                    >
                      {actingNow ? "Switch to Personal" : "Act as Page"}
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm">{pg.bio}</p>

              {/* Insights Dashboard */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="fb-input rounded-xl p-3">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--fb-text-secondary)]">
                    <BarChart3 className="h-4 w-4 text-[#1877F2]" /> Post Reach (28d)
                  </div>
                  <div className="mt-1 text-xl font-bold">{pg.insights.postReach.toLocaleString()}</div>
                </div>
                <div className="fb-input rounded-xl p-3">
                  <div className="text-xs text-[var(--fb-text-secondary)]">Engagement</div>
                  <div className="mt-1 text-xl font-bold">{pg.insights.engagement.toLocaleString()}</div>
                </div>
                <div className="fb-input rounded-xl p-3">
                  <div className="text-xs text-[var(--fb-text-secondary)]">Follower Growth</div>
                  <div className="mt-1 text-xl font-bold text-emerald-500">
                    +{pg.insights.followerGrowthPct}%
                  </div>
                </div>
              </div>

              {/* Services & Reviews */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="mb-2 text-sm font-bold">Services / Showcase</h4>
                  <div className="space-y-2 text-xs">
                    {pg.services.map((s) => (
                      <div key={s.id} className="fb-input flex items-center justify-between rounded-lg p-2.5">
                        <div>
                          <div className="font-bold">{s.title}</div>
                          <div className="text-[var(--fb-text-secondary)]">{s.description}</div>
                        </div>
                        <span className="font-bold text-[#1877F2]">{s.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 text-sm font-bold">Reviews &amp; Recommendations</h4>
                  <div className="space-y-2 text-xs">
                    {pg.reviews.map((r) => (
                      <div key={r.id} className="fb-input rounded-lg p-2.5">
                        <div className="flex items-center gap-1 font-bold">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {r.rating}.0 • {r.authorName}
                        </div>
                        <p className="mt-0.5 text-[var(--fb-text-secondary)]">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await mutateApi("/api/social-hub", {
                action: "create_page",
                name,
                category,
                bio,
              });
              setName("");
              setBio("");
              setCreateOpen(false);
            }}
            className="fb-card w-full max-w-[420px] space-y-3 p-5 text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h3 className="font-bold">Create Page</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="fb-input rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Page Name" required className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" required className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Page bio" className="fb-input w-full rounded-lg p-2.5 outline-none" />
            <button type="submit" className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2 font-semibold text-white">
              Create Page
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
