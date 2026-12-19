"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Camera,
  Check,
  Edit3,
  Globe,
  GraduationCap,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  MoveVertical,
  Sparkles,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import { PostCard } from "@/components/feed/PostCard";
import { PostComposerTrigger } from "@/components/feed/PostComposer";
import type { FriendTier } from "@/types/social";

export function ProfileView() {
  const { data, selectedProfileId, openProfile, mutateApi, messageUser, openLightbox } =
    useFaceback();

  const [tab, setTab] = useState<"POSTS" | "ABOUT" | "FRIENDS" | "PHOTOS">("POSTS");
  const [aboutSection, setAboutSection] = useState<
    "OVERVIEW" | "WORK" | "PLACES" | "CONTACT" | "FAMILY" | "DETAILS"
  >("OVERVIEW");
  const [friendSubTab, setFriendSubTab] = useState<"ALL" | "MUTUAL" | "REQUESTS">("ALL");
  const [editOpen, setEditOpen] = useState(false);
  const [friendsDropdownOpen, setFriendsDropdownOpen] = useState(false);
  const [coverAdjustMode, setCoverAdjustMode] = useState(false);
  const [timelineFilter, setTimelineFilter] = useState("");

  const viewer = data?.viewer;
  const profile =
    data?.profiles.find((p) => p.userId === (selectedProfileId ?? viewer?.userId)) ??
    viewer;

  const [bioDraft, setBioDraft] = useState(profile?.bio ?? "");
  const [workDraft, setWorkDraft] = useState(profile?.workplace ?? "");
  const [roleDraft, setRoleDraft] = useState(profile?.roleTitle ?? "");
  const [eduDraft, setEduDraft] = useState(profile?.education ?? "");
  const [cityDraft, setCityDraft] = useState(profile?.currentCity ?? "");
  const [coverUrlDraft, setCoverUrlDraft] = useState(profile?.coverUrl ?? "");
  const [avatarUrlDraft, setAvatarUrlDraft] = useState(profile?.avatarUrl ?? "");
  const [coverPosY, setCoverPosY] = useState(profile?.coverPositionY ?? 50);

  if (!profile || !viewer) return null;

  const isOwn = profile.userId === viewer.userId;
  const profilePosts = (data?.posts ?? [])
    .filter((p) => p.authorId === profile.userId)
    .filter((p) =>
      timelineFilter.trim()
        ? p.content.toLowerCase().includes(timelineFilter.toLowerCase())
        : true
    );

  const profilePhotos = profilePosts.flatMap((p) =>
    p.media
      .filter((m) => m.mediaType === "IMAGE")
      .map((m, idx) => ({ post: p, idx, url: m.url }))
  );

  const friendProfiles = (data?.profiles ?? []).filter(
    (p) => p.userId !== profile.userId && p.friendshipStatus === "ACCEPTED"
  );
  const mutualFriends = (data?.profiles ?? []).filter(
    (p) =>
      p.userId !== viewer.userId &&
      p.userId !== profile.userId &&
      p.friendshipStatus === "ACCEPTED"
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateApi("/api/social-hub", {
      action: "update_profile",
      bio: bioDraft,
      workplace: workDraft,
      roleTitle: roleDraft,
      education: eduDraft,
      currentCity: cityDraft,
      coverUrl: coverUrlDraft,
      avatarUrl: avatarUrlDraft,
      coverPositionY: coverPosY,
    });
    setEditOpen(false);
    setCoverAdjustMode(false);
  };

  return (
    <div className="mx-auto max-w-[1040px] space-y-4 pb-16">
      {/* Cover + Profile Header */}
      <div className="fb-card overflow-hidden">
        <div className="relative h-56 w-full bg-gradient-to-r from-[#1877F2] to-indigo-600 sm:h-72">
          {profile.coverUrl && (
            <img
              src={profile.coverUrl}
              alt="Cover"
              className="h-full w-full object-cover"
              style={{ objectPosition: `50% ${coverAdjustMode ? coverPosY : profile.coverPositionY}%` }}
            />
          )}
          {isOwn && (
            <div className="absolute right-4 bottom-3 flex gap-2">
              <button
                type="button"
                onClick={() => setCoverAdjustMode((m) => !m)}
                className="fb-card flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <MoveVertical className="h-3.5 w-3.5" />
                {coverAdjustMode ? "Done" : "Reposition"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBioDraft(profile.bio);
                  setWorkDraft(profile.workplace);
                  setRoleDraft(profile.roleTitle);
                  setEduDraft(profile.education);
                  setCityDraft(profile.currentCity);
                  setCoverUrlDraft(profile.coverUrl);
                  setAvatarUrlDraft(profile.avatarUrl);
                  setEditOpen(true);
                }}
                className="fb-card flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Camera className="h-3.5 w-3.5" /> Edit Cover Photo
              </button>
            </div>
          )}
        </div>

        {coverAdjustMode && isOwn && (
          <div className="flex items-center justify-between border-b border-[var(--fb-divider)] bg-[#1877F2]/10 px-4 py-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-semibold">Vertical Cover Position: {coverPosY}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={coverPosY}
                onChange={(e) => setCoverPosY(Number(e.target.value))}
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                await mutateApi("/api/social-hub", {
                  action: "update_profile",
                  coverPositionY: coverPosY,
                });
                setCoverAdjustMode(false);
              }}
              className="cursor-pointer rounded bg-[#1877F2] px-3 py-1 font-semibold text-white"
            >
              Save position
            </button>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-4 px-6 pb-4 sm:flex-row sm:items-end">
          <div className="-mt-12 flex flex-col items-center gap-4 sm:-mt-8 sm:flex-row sm:items-end">
            <div className="relative">
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-32 w-32 rounded-full border-4 border-[var(--fb-card)] object-cover shadow-lg sm:h-36 sm:w-36"
              />
              {profile.isOnline && (
                <span className="absolute right-2 bottom-2 h-5 w-5 rounded-full bg-emerald-500 ring-4 ring-[var(--fb-card)]" />
              )}
            </div>
            <div className="text-center sm:pb-2 sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h1 className="text-2xl font-extrabold">{profile.displayName}</h1>
                {profile.pronouns && (
                  <span className="text-sm text-[var(--fb-text-secondary)]">
                    ({profile.pronouns})
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-[var(--fb-text-secondary)]">
                {profile.friendCount} friends • {profile.followerCount.toLocaleString()} followers
                {!isOwn && profile.mutualFriendCount
                  ? ` • ${profile.mutualFriendCount} mutual`
                  : ""}
              </p>
              {profile.bio && (
                <p className="mt-1 max-w-xl text-sm text-[var(--fb-text-secondary)]">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {/* Dynamic Relationship Action Buttons */}
          <div className="relative flex flex-wrap items-center gap-2">
            {isOwn ? (
              <button
                type="button"
                onClick={() => {
                  setBioDraft(profile.bio);
                  setWorkDraft(profile.workplace);
                  setRoleDraft(profile.roleTitle);
                  setEduDraft(profile.education);
                  setCityDraft(profile.currentCity);
                  setCoverUrlDraft(profile.coverUrl);
                  setAvatarUrlDraft(profile.avatarUrl);
                  setEditOpen(true);
                }}
                className="fb-input flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
              >
                <Edit3 className="h-4 w-4" /> Edit Profile
              </button>
            ) : (
              <>
                {profile.friendshipStatus === "NONE" && (
                  <button
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/friends", {
                        action: "send_request",
                        targetUserId: profile.userId,
                      })
                    }
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-semibold text-white"
                  >
                    <UserPlus className="h-4 w-4" /> Add Friend
                  </button>
                )}

                {profile.friendshipStatus === "PENDING_SENT" && (
                  <button
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/friends", {
                        action: "cancel_request",
                        targetUserId: profile.userId,
                      })
                    }
                    className="fb-input flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
                  >
                    Cancel Request
                  </button>
                )}

                {profile.friendshipStatus === "PENDING_RECEIVED" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void mutateApi("/api/friends", {
                          action: "accept_request",
                          targetUserId: profile.userId,
                        })
                      }
                      className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1877F2] px-3 py-2 text-sm font-semibold text-white"
                    >
                      <Check className="h-4 w-4" /> Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void mutateApi("/api/friends", {
                          action: "decline_request",
                          targetUserId: profile.userId,
                        })
                      }
                      className="fb-input cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                )}

                {profile.friendshipStatus === "ACCEPTED" && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setFriendsDropdownOpen((o) => !o)}
                      className="fb-input flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
                    >
                      <UserCheck className="h-4 w-4 text-[#1877F2]" /> Friends
                    </button>
                    {friendsDropdownOpen && (
                      <div className="fb-card absolute right-0 top-11 z-30 w-52 p-1.5 text-xs shadow-xl">
                        <button
                          type="button"
                          onClick={() => {
                            void mutateApi("/api/friends", {
                              action: "toggle_favorite",
                              targetUserId: profile.userId,
                            });
                            setFriendsDropdownOpen(false);
                          }}
                          className="fb-hover flex w-full cursor-pointer items-center justify-between rounded p-2 text-left"
                        >
                          <span>Favorites</span>
                          {profile.isFavorite && <Check className="h-3.5 w-3.5 text-[#1877F2]" />}
                        </button>
                        {(["CLOSE_FRIEND", "ACQUAINTANCE", "RESTRICTED"] as FriendTier[]).map(
                          (tier) => (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => {
                                void mutateApi("/api/friends", {
                                  action: "set_tier",
                                  targetUserId: profile.userId,
                                  tier,
                                });
                                setFriendsDropdownOpen(false);
                              }}
                              className="fb-hover flex w-full cursor-pointer items-center justify-between rounded p-2 text-left"
                            >
                              <span>List: {tier.replace("_", " ")}</span>
                              {profile.friendTier === tier && (
                                <Check className="h-3.5 w-3.5 text-[#1877F2]" />
                              )}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            void mutateApi("/api/friends", {
                              action: "toggle_follow",
                              targetUserId: profile.userId,
                            });
                            setFriendsDropdownOpen(false);
                          }}
                          className="fb-hover flex w-full cursor-pointer items-center rounded p-2 text-left"
                        >
                          {profile.isFollowing ? "Unfollow" : "Follow"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void mutateApi("/api/friends", {
                              action: "unfriend",
                              targetUserId: profile.userId,
                            });
                            setFriendsDropdownOpen(false);
                          }}
                          className="fb-hover flex w-full cursor-pointer items-center gap-1.5 rounded p-2 text-left text-rose-500"
                        >
                          <UserMinus className="h-3.5 w-3.5" /> Unfriend
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void messageUser(profile.userId)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" /> Message
                </button>
              </>
            )}
          </div>
        </div>

        {/* Profile Sub-Tabs */}
        <div className="flex gap-1 border-t border-[var(--fb-divider)] px-6 text-sm font-semibold">
          {(["POSTS", "ABOUT", "FRIENDS", "PHOTOS"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`relative cursor-pointer px-4 py-3 ${
                tab === t ? "text-[#1877F2]" : "fb-hover text-[var(--fb-text-secondary)]"
              }`}
            >
              {t === "POSTS"
                ? "Posts"
                : t === "ABOUT"
                ? "About"
                : t === "FRIENDS"
                ? "Friends"
                : "Photos & Videos"}
              {tab === t && (
                <span className="absolute right-1 bottom-0 left-1 h-[3px] rounded-t bg-[#1877F2]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* TAB: POSTS */}
      {tab === "POSTS" && (
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          {/* Left Sticky Column */}
          <div className="space-y-4">
            <div className="fb-card space-y-3 p-4 text-sm">
              <h2 className="text-lg font-bold">Intro</h2>
              {profile.workplace && (
                <div className="flex items-center gap-2.5">
                  <Briefcase className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                  <span>
                    {profile.roleTitle ? `${profile.roleTitle} at ` : "Works at "}
                    <strong>{profile.workplace}</strong>
                  </span>
                </div>
              )}
              {profile.education && (
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                  <span>Studied at <strong>{profile.education}</strong></span>
                </div>
              )}
              {profile.currentCity && (
                <div className="flex items-center gap-2.5">
                  <Home className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                  <span>Lives in <strong>{profile.currentCity}</strong></span>
                </div>
              )}
              {profile.hometown && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                  <span>From <strong>{profile.hometown}</strong></span>
                </div>
              )}
              {profile.relationship && (
                <div className="flex items-center gap-2.5">
                  <Heart className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                  <span>{profile.relationship}</span>
                </div>
              )}
              {profile.website && (
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                  <a href={profile.website} target="_blank" rel="noreferrer" className="text-[#1877F2] hover:underline">
                    {profile.website}
                  </a>
                </div>
              )}

              {profile.featuredPhotos.length > 0 && (
                <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
                    Featured
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {profile.featuredPhotos.slice(0, 3).map((url, idx) => (
                      <img key={idx} src={url} alt="Featured" className="h-24 w-full rounded-lg object-cover" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Photos 9-grid */}
            <div className="fb-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-bold">Photos</h3>
                <button
                  type="button"
                  onClick={() => setTab("PHOTOS")}
                  className="cursor-pointer text-xs font-semibold text-[#1877F2]"
                >
                  See all photos
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-lg">
                {profilePhotos.slice(0, 9).map((ph, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => openLightbox(ph.post, ph.idx)}
                    className="cursor-pointer overflow-hidden"
                  >
                    <img src={ph.url} alt="Grid" className="h-24 w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Friends 9-grid */}
            <div className="fb-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-bold">Friends</h3>
                <button
                  type="button"
                  onClick={() => setTab("FRIENDS")}
                  className="cursor-pointer text-xs font-semibold text-[#1877F2]"
                >
                  See all friends
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {friendProfiles.slice(0, 9).map((fr) => (
                  <button
                    key={fr.userId}
                    type="button"
                    onClick={() => openProfile(fr.userId)}
                    className="cursor-pointer text-left"
                  >
                    <img src={fr.avatarUrl} alt={fr.displayName} className="h-24 w-full rounded-lg object-cover" />
                    <div className="mt-1 truncate text-xs font-semibold">{fr.displayName}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Timeline */}
          <div className="space-y-4">
            {isOwn && <PostComposerTrigger />}
            <div className="fb-card flex items-center justify-between gap-3 p-3 text-sm">
              <span className="font-bold">Posts</span>
              <input
                type="text"
                value={timelineFilter}
                onChange={(e) => setTimelineFilter(e.target.value)}
                placeholder="Filter posts on timeline..."
                className="fb-input rounded-full px-3.5 py-1.5 text-xs outline-none"
              />
            </div>
            {profilePosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}

      {/* TAB: ABOUT */}
      {tab === "ABOUT" && (
        <div className="fb-card grid overflow-hidden md:grid-cols-[240px_1fr]">
          <div className="border-r border-[var(--fb-divider)] p-3 text-sm font-semibold">
            {(
              [
                ["OVERVIEW", "Overview"],
                ["WORK", "Work and education"],
                ["PLACES", "Places lived"],
                ["CONTACT", "Contact and basic info"],
                ["FAMILY", "Family and relationships"],
                ["DETAILS", "Details about you"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setAboutSection(key)}
                className={`block w-full cursor-pointer rounded-lg px-3 py-2.5 text-left ${
                  aboutSection === key ? "bg-[#1877F2]/10 text-[#1877F2]" : "fb-hover"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="space-y-3 p-6 text-sm">
            <h3 className="text-lg font-bold">
              {aboutSection === "OVERVIEW"
                ? "Overview"
                : aboutSection === "WORK"
                ? "Work & Education"
                : aboutSection === "PLACES"
                ? "Places Lived"
                : aboutSection === "CONTACT"
                ? "Contact & Basic Info"
                : aboutSection === "FAMILY"
                ? "Relationships"
                : "Details, Hobbies & Quotes"}
            </h3>
            {(aboutSection === "OVERVIEW" || aboutSection === "WORK") && (
              <>
                <p><strong>Role:</strong> {profile.roleTitle || "Member"} at {profile.workplace || "—"}</p>
                <p><strong>Education:</strong> {profile.education || "—"}</p>
              </>
            )}
            {(aboutSection === "OVERVIEW" || aboutSection === "PLACES") && (
              <>
                <p><strong>Current city:</strong> {profile.currentCity || "—"}</p>
                <p><strong>Hometown:</strong> {profile.hometown || "—"}</p>
              </>
            )}
            {(aboutSection === "OVERVIEW" || aboutSection === "CONTACT") && (
              <>
                <p><strong>Email:</strong> {profile.email}</p>
                <p><strong>Website:</strong> {profile.website || "—"}</p>
                <p><strong>Birthday:</strong> {profile.dateOfBirth}</p>
              </>
            )}
            {(aboutSection === "OVERVIEW" || aboutSection === "FAMILY") && (
              <p><strong>Relationship Status:</strong> {profile.relationship || "—"}</p>
            )}
            {(aboutSection === "OVERVIEW" || aboutSection === "DETAILS") && (
              <>
                <p><strong>Hobbies:</strong> {profile.hobbies.join(", ") || "—"}</p>
                <p><strong>Travel Plans:</strong> {profile.travelPlans.join(", ") || "—"}</p>
                <p><strong>Favorite Quote:</strong> &ldquo;{profile.favoriteQuotes || "—"}&rdquo;</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB: FRIENDS */}
      {tab === "FRIENDS" && (
        <div className="fb-card p-4">
          <div className="mb-4 flex gap-2 border-b border-[var(--fb-divider)] pb-3 text-sm font-semibold">
            {(["ALL", "MUTUAL", "REQUESTS"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFriendSubTab(st)}
                className={`cursor-pointer rounded-full px-4 py-1.5 ${
                  friendSubTab === st ? "bg-[#1877F2] text-white" : "fb-input"
                }`}
              >
                {st === "ALL" ? "All Friends" : st === "MUTUAL" ? "Mutual Friends" : "Requests"}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(friendSubTab === "ALL"
              ? friendProfiles
              : friendSubTab === "MUTUAL"
              ? mutualFriends
              : (data?.profiles ?? []).filter((p) => p.friendshipStatus === "PENDING_RECEIVED")
            ).map((person) => (
              <div key={person.userId} className="fb-card flex items-center justify-between p-3">
                <button
                  type="button"
                  onClick={() => openProfile(person.userId)}
                  className="flex cursor-pointer items-center gap-3 text-left"
                >
                  <img src={person.avatarUrl} alt={person.displayName} className="h-14 w-14 rounded-lg object-cover" />
                  <div>
                    <div className="font-bold">{person.displayName}</div>
                    <div className="text-xs text-[var(--fb-text-secondary)]">
                      {person.currentCity || "Faceback"}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void messageUser(person.userId)}
                  className="fb-input cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Message
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PHOTOS & VIDEOS */}
      {tab === "PHOTOS" && (
        <div className="fb-card p-4">
          <h3 className="mb-3 text-lg font-bold">Your Photos &amp; Media</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {profilePhotos.map((ph, i) => (
              <button
                key={i}
                type="button"
                onClick={() => openLightbox(ph.post, ph.idx)}
                className="cursor-pointer overflow-hidden rounded-lg"
              >
                <img src={ph.url} alt="Album item" className="h-44 w-full object-cover transition-transform hover:scale-105" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={handleSaveProfile} className="fb-card max-h-[90vh] w-full max-w-[480px] space-y-3 overflow-y-auto p-5 text-sm shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Sparkles className="h-4 w-4 text-[#1877F2]" /> Edit Profile
              </h3>
              <button type="button" onClick={() => setEditOpen(false)} className="fb-input rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input type="url" value={avatarUrlDraft} onChange={(e) => setAvatarUrlDraft(e.target.value)} placeholder="Avatar image URL" className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <input type="url" value={coverUrlDraft} onChange={(e) => setCoverUrlDraft(e.target.value)} placeholder="Cover photo URL" className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <textarea rows={2} value={bioDraft} onChange={(e) => setBioDraft(e.target.value)} placeholder="Bio" className="fb-input w-full rounded-lg p-2.5 outline-none" />
            <input type="text" value={workDraft} onChange={(e) => setWorkDraft(e.target.value)} placeholder="Workplace" className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <input type="text" value={roleDraft} onChange={(e) => setRoleDraft(e.target.value)} placeholder="Role / Title" className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <input type="text" value={eduDraft} onChange={(e) => setEduDraft(e.target.value)} placeholder="Education" className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <input type="text" value={cityDraft} onChange={(e) => setCityDraft(e.target.value)} placeholder="Current city" className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <button type="submit" className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2.5 font-semibold text-white">
              Save Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
