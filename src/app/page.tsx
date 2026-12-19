"use client";

import React from "react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import { TopNavBar } from "@/components/layout/TopNavBar";
import {
  LeftNavigationRail,
  MobileBottomNav,
  RightContactsRail,
} from "@/components/layout/AppShell";
import { StoriesSection } from "@/components/feed/StoriesSection";
import {
  PostComposerModal,
  PostComposerTrigger,
} from "@/components/feed/PostComposer";
import { PostCard } from "@/components/feed/PostCard";
import { MediaLightbox } from "@/components/feed/MediaLightbox";
import { AuthModal } from "@/components/auth/AuthModal";
import { ProfileView } from "@/components/profile/ProfileView";
import { FriendsView } from "@/components/friends/FriendsView";
import { MessengerDock } from "@/components/messenger/MessengerDock";
import { MessagesWorkspace } from "@/components/messenger/MessagesWorkspace";
import {
  GamingView,
  ReelsView,
  WatchView,
} from "@/components/modules/ReelsAndWatchView";
import {
  GroupsView,
  PagesView,
} from "@/components/modules/CommunitiesAndPagesView";
import {
  EventsView,
  MarketplaceView,
  MemoriesView,
  SavedView,
  SettingsView,
} from "@/components/modules/CommerceEventsAndSettingsView";

const FEED_FILTERS = [
  { id: "ALL", label: "All Feeds" },
  { id: "FAVORITES", label: "Favorites" },
  { id: "FRIENDS", label: "Friends" },
  { id: "GROUPS", label: "Groups" },
  { id: "PAGES", label: "Pages" },
];

export default function FacebackHomePage() {
  const { data, isLoading, activeRoute, feedFilter, setFeedFilter } = useFaceback();

  return (
    <div className="min-h-screen bg-[var(--fb-canvas)] text-[var(--fb-text)]">
      <TopNavBar />

      <main className="mx-auto max-w-[1600px] px-2 pt-4 sm:px-4">
        {activeRoute === "HOME" && (
          <div className="flex justify-center gap-6 pb-20 lg:justify-between">
            <LeftNavigationRail />

            <section className="w-full max-w-[640px] space-y-4">
              {/* Feed Filter Pills */}
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {FEED_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFeedFilter(f.id)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      feedFilter === f.id
                        ? "bg-[#1877F2] text-white"
                        : "fb-card fb-hover text-[var(--fb-text-secondary)]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <StoriesSection />
              <PostComposerTrigger />

              {isLoading && !data ? (
                <div className="space-y-4">
                  {[1, 2].map((n) => (
                    <div key={n} className="fb-card h-56 animate-pulse p-4" />
                  ))}
                </div>
              ) : (data?.posts ?? []).length === 0 ? (
                <div className="fb-card p-8 text-center text-sm text-[var(--fb-text-secondary)]">
                  No posts match this feed filter yet.
                </div>
              ) : (
                (data?.posts ?? []).map((post) => (
                  <PostCard key={post.id} post={post} />
                ))
              )}
            </section>

            <RightContactsRail />
          </div>
        )}

        {activeRoute === "PROFILE" && <ProfileView />}
        {activeRoute === "FRIENDS" && <FriendsView />}
        {activeRoute === "MESSAGES" && <MessagesWorkspace />}
        {activeRoute === "REELS" && <ReelsView />}
        {activeRoute === "WATCH" && <WatchView />}
        {activeRoute === "GAMING" && <GamingView />}
        {activeRoute === "GROUPS" && <GroupsView />}
        {activeRoute === "PAGES" && <PagesView />}
        {activeRoute === "MARKETPLACE" && <MarketplaceView />}
        {activeRoute === "EVENTS" && <EventsView />}
        {activeRoute === "MEMORIES" && <MemoriesView />}
        {activeRoute === "SAVED" && <SavedView />}
        {activeRoute === "SETTINGS" && <SettingsView />}
      </main>

      <MobileBottomNav />
      <MessengerDock />
      <PostComposerModal />
      <MediaLightbox />
      <AuthModal />
    </div>
  );
}
