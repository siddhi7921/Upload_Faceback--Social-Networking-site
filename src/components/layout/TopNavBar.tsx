"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Bookmark,
  Calendar,
  CheckCheck,
  ChevronDown,
  Clock,
  Compass,
  Flag,
  Gamepad2,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  Tv,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  type ActiveRoute,
  type SearchResultsPayload,
  useFaceback,
} from "@/components/providers/FacebackProviders";

export function TopNavBar() {
  const {
    data,
    theme,
    toggleTheme,
    activeRoute,
    setActiveRoute,
    openProfile,
    mutateApi,
    openChatWindow,
    setComposerOpen,
    setComposerPresetMode,
    setStoryCreatorOpen,
    setAuthModalOpen,
  } = useFaceback();

  const [searchText, setSearchText] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResultsPayload | null>(null);
  const [openMenu, setOpenMenu] = useState<"CREATE" | "MESSENGER" | "NOTIF" | "ACCOUNT" | null>(null);
  const [notifTab, setNotifTab] = useState<"ALL" | "UNREAD">("ALL");

  const viewer = data?.viewer;
  const actingPage = data?.actingAsPageId
    ? data.pages.find((p) => p.id === data.actingAsPageId)
    : null;
  const unreadNotifs = (data?.notifications ?? []).filter((n) => !n.isRead);
  const unreadMessages = (data?.conversations ?? []).reduce(
    (sum, c) => sum + c.unreadCount,
    0
  );

  useEffect(() => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/bootstrap?q=${encodeURIComponent(trimmed)}`);
        const json = (await res.json()) as { searchResults?: SearchResultsPayload };
        if (json.searchResults) setSearchResults(json.searchResults);
      } catch {
        // Ignore transient search error
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchText]);

  const centerTabs: Array<{ id: ActiveRoute; label: string; icon: React.ReactNode }> = [
    { id: "HOME", label: "Home", icon: <Home className="h-6 w-6" /> },
    { id: "REELS", label: "Video / Reels", icon: <Tv className="h-6 w-6" /> },
    { id: "MARKETPLACE", label: "Marketplace", icon: <Store className="h-6 w-6" /> },
    { id: "GROUPS", label: "Groups", icon: <Users className="h-6 w-6" /> },
    { id: "GAMING", label: "Gaming", icon: <Gamepad2 className="h-6 w-6" /> },
  ];

  const handleQuickCreate = (target: string) => {
    setOpenMenu(null);
    if (target === "POST") {
      setComposerPresetMode("POST");
      setComposerOpen(true);
    } else if (target === "LIFE_EVENT") {
      setComposerPresetMode("LIFE_EVENT");
      setComposerOpen(true);
    } else if (target === "STORY") {
      setStoryCreatorOpen(true);
    } else if (target === "REEL") {
      setActiveRoute("REELS");
    } else if (target === "PAGE") {
      setActiveRoute("PAGES");
    } else if (target === "GROUP") {
      setActiveRoute("GROUPS");
    } else if (target === "EVENT") {
      setActiveRoute("EVENTS");
    } else if (target === "LISTING") {
      setActiveRoute("MARKETPLACE");
    }
  };

  return (
    <header className="sticky top-0 z-40 h-[56px] w-full border-b border-[var(--fb-divider)] bg-[var(--fb-card)] px-3 shadow-sm">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-2">
        {/* Left: Brand + Global Predictive Search */}
        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveRoute("HOME")}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#1877F2] text-2xl font-extrabold text-white shadow-sm hover:bg-[#166FE5]"
            aria-label="Faceback Home"
          >
            f
          </button>

          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--fb-text-secondary)]" />
            <input
              type="text"
              value={searchText}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchText.trim()) {
                  void mutateApi("/api/social-hub", {
                    action: "record_search",
                    query: searchText.trim(),
                  });
                }
              }}
              placeholder="Search Faceback"
              className="fb-input h-10 w-[180px] rounded-full pl-9 pr-8 text-sm outline-none transition-all focus:w-[260px] sm:w-[240px] lg:focus:w-[300px]"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  setSearchResults(null);
                }}
                className="absolute right-2.5 cursor-pointer text-[var(--fb-text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {searchFocused && (
              <div className="fb-card absolute top-12 left-0 z-50 max-h-[75vh] w-[340px] overflow-y-auto p-3 shadow-2xl sm:w-[390px]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {searchText.trim() ? "Search Results" : "Recent Searches"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchFocused(false)}
                    className="cursor-pointer text-xs text-[#1877F2]"
                  >
                    Close
                  </button>
                </div>

                {!searchText.trim() ? (
                  <div className="space-y-1">
                    {(data?.searchHistory ?? []).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSearchText(item)}
                        className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm"
                      >
                        <Clock className="h-4 w-4 text-[var(--fb-text-secondary)]" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                ) : searchResults ? (
                  <div className="space-y-3 text-sm">
                    {searchResults.people.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
                          People
                        </p>
                        {searchResults.people.slice(0, 4).map((p) => (
                          <button
                            key={p.userId}
                            type="button"
                            onClick={() => {
                              openProfile(p.userId);
                              setSearchFocused(false);
                            }}
                            className="fb-hover flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left"
                          >
                            <img
                              src={p.avatarUrl}
                              alt={p.displayName}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                            <div>
                              <div className="font-semibold">{p.displayName}</div>
                              <div className="text-xs text-[var(--fb-text-secondary)]">
                                {p.currentCity || "Faceback Member"}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.groups.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
                          Groups
                        </p>
                        {searchResults.groups.map((g) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => {
                              setActiveRoute("GROUPS");
                              setSearchFocused(false);
                            }}
                            className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
                          >
                            <Users className="h-4 w-4 text-[#1877F2]" />
                            <span>{g.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.marketplace.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
                          Marketplace
                        </p>
                        {searchResults.marketplace.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setActiveRoute("MARKETPLACE");
                              setSearchFocused(false);
                            }}
                            className="fb-hover flex w-full cursor-pointer items-center justify-between rounded-lg p-2 text-left"
                          >
                            <span>{m.title}</span>
                            <span className="font-semibold text-[#1877F2]">
                              ${(m.priceCents / 100).toFixed(0)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.pages.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
                          Pages
                        </p>
                        {searchResults.pages.map((pg) => (
                          <button
                            key={pg.id}
                            type="button"
                            onClick={() => {
                              setActiveRoute("PAGES");
                              setSearchFocused(false);
                            }}
                            className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
                          >
                            <Flag className="h-4 w-4 text-[#1877F2]" />
                            <span>{pg.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.events.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase text-[var(--fb-text-secondary)]">
                          Events
                        </p>
                        {searchResults.events.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => {
                              setActiveRoute("EVENTS");
                              setSearchFocused(false);
                            }}
                            className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left"
                          >
                            <Calendar className="h-4 w-4 text-[#F33E58]" />
                            <span>{ev.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.posts.length === 0 &&
                      searchResults.people.length === 0 &&
                      searchResults.groups.length === 0 &&
                      searchResults.marketplace.length === 0 &&
                      searchResults.pages.length === 0 &&
                      searchResults.events.length === 0 && (
                        <p className="py-4 text-center text-xs text-[var(--fb-text-secondary)]">
                          No matches found for &ldquo;{searchText}&rdquo;.
                        </p>
                      )}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Center Navigation Tabs (Desktop) */}
        <nav className="hidden h-full flex-1 items-center justify-center gap-1 md:flex max-w-[600px]">
          {centerTabs.map((tab) => {
            const active = activeRoute === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRoute(tab.id)}
                title={tab.label}
                className={`relative flex h-full flex-1 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                  active
                    ? "text-[#1877F2]"
                    : "fb-hover text-[var(--fb-text-secondary)]"
                }`}
              >
                {tab.icon}
                {active && (
                  <span className="absolute right-1 bottom-0 left-1 h-[3px] rounded-t bg-[#1877F2]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Utility Cluster */}
        <div className="relative flex items-center gap-2">
          {/* + Create Menu */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "CREATE" ? null : "CREATE")}
            title="Create"
            className={`fb-input flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ${
              openMenu === "CREATE" ? "bg-[#E7F3FF] text-[#1877F2]" : ""
            }`}
          >
            <Plus className="h-5 w-5" />
          </button>

          {/* Messenger Dropdown */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "MESSENGER" ? null : "MESSENGER")}
            title="Messenger"
            className={`fb-input relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ${
              openMenu === "MESSENGER" ? "bg-[#E7F3FF] text-[#1877F2]" : ""
            }`}
          >
            <MessageCircle className="h-5 w-5" />
            {unreadMessages > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E41E3F] px-1 text-[11px] font-bold text-white">
                {unreadMessages}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "NOTIF" ? null : "NOTIF")}
            title="Notifications"
            className={`fb-input relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ${
              openMenu === "NOTIF" ? "bg-[#E7F3FF] text-[#1877F2]" : ""
            }`}
          >
            <Bell className="h-5 w-5" />
            {unreadNotifs.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E41E3F] px-1 text-[11px] font-bold text-white">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {/* Account Avatar Menu */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "ACCOUNT" ? null : "ACCOUNT")}
            className="relative flex cursor-pointer items-center"
            title="Account"
          >
            <img
              src={actingPage?.avatarUrl || viewer?.avatarUrl || "/images/profile-pic.jpg"}
              alt={actingPage?.name || viewer?.displayName || "Account"}
              className="h-10 w-10 rounded-full border border-[var(--fb-divider)] object-cover"
            />
            <span className="fb-card absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full">
              <ChevronDown className="h-3 w-3" />
            </span>
          </button>

          {/* DROPDOWN PANELS */}
          {openMenu === "CREATE" && (
            <div className="fb-card absolute top-13 right-0 z-50 w-[310px] p-3 shadow-2xl">
              <h3 className="mb-2 px-2 text-lg font-bold">Create</h3>
              <div className="space-y-1 text-sm">
                {[
                  { key: "POST", label: "Post", desc: "Share an update on Feed", icon: <Compass className="h-4 w-4" /> },
                  { key: "STORY", label: "Story", desc: "Share a photo or text card (24h)", icon: <Sparkles className="h-4 w-4" /> },
                  { key: "REEL", label: "Reel", desc: "Create a short vertical video", icon: <Video className="h-4 w-4" /> },
                  { key: "LIFE_EVENT", label: "Life Event", desc: "Highlight a milestone", icon: <Calendar className="h-4 w-4" /> },
                  { key: "PAGE", label: "Page", desc: "Connect brand or creator profile", icon: <Flag className="h-4 w-4" /> },
                  { key: "GROUP", label: "Group", desc: "Build a community space", icon: <Users className="h-4 w-4" /> },
                  { key: "EVENT", label: "Event", desc: "Host online or in-person", icon: <Calendar className="h-4 w-4" /> },
                  { key: "LISTING", label: "Marketplace Listing", desc: "Sell an item locally", icon: <ShoppingBag className="h-4 w-4" /> },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleQuickCreate(item.key)}
                    className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                  >
                    <span className="fb-input flex h-9 w-9 items-center justify-center rounded-full">
                      {item.icon}
                    </span>
                    <div>
                      <div className="font-semibold">{item.label}</div>
                      <div className="text-xs text-[var(--fb-text-secondary)]">{item.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {openMenu === "MESSENGER" && (
            <div className="fb-card absolute top-13 right-0 z-50 w-[340px] p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between px-1">
                <h3 className="text-lg font-bold">Chats</h3>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("MESSAGES");
                    setOpenMenu(null);
                  }}
                  className="cursor-pointer text-xs font-semibold text-[#1877F2] hover:underline"
                >
                  See all in Messenger
                </button>
              </div>
              <div className="max-h-[340px] space-y-1 overflow-y-auto">
                {(data?.conversations ?? []).map((conv) => {
                  const last = conv.messages[conv.messages.length - 1];
                  const peer = conv.participants.find((p) => p.id !== viewer?.userId);
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => {
                        openChatWindow(conv.id);
                        setOpenMenu(null);
                      }}
                      className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                    >
                      <div className="relative">
                        <img
                          src={peer?.avatar || "/images/profile-pic.jpg"}
                          alt={conv.title}
                          className="h-11 w-11 rounded-full object-cover"
                        />
                        {peer?.isOnline && (
                          <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-[var(--fb-card)]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{conv.title}</div>
                        <div className="truncate text-xs text-[var(--fb-text-secondary)]">
                          {last ? `${last.senderName.split(" ")[0]}: ${last.content}` : "Start chatting"}
                        </div>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#1877F2]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {openMenu === "NOTIF" && (
            <div className="fb-card absolute top-13 right-0 z-50 w-[350px] p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between px-1">
                <h3 className="text-lg font-bold">Notifications</h3>
                <button
                  type="button"
                  onClick={() =>
                    void mutateApi("/api/social-hub", { action: "mark_notifications_read" })
                  }
                  className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#1877F2] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              </div>
              <div className="mb-2 flex gap-2 px-1">
                {(["ALL", "UNREAD"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNotifTab(t)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      notifTab === t
                        ? "bg-[#E7F3FF] text-[#1877F2]"
                        : "fb-hover text-[var(--fb-text-secondary)]"
                    }`}
                  >
                    {t === "ALL" ? "All" : `Unread (${unreadNotifs.length})`}
                  </button>
                ))}
              </div>
              <div className="max-h-[340px] space-y-1 overflow-y-auto">
                {(notifTab === "UNREAD" ? unreadNotifs : data?.notifications ?? []).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      void mutateApi("/api/social-hub", {
                        action: "mark_notifications_read",
                        notificationId: n.id,
                      });
                      if (n.type === "FRIEND_REQUEST") setActiveRoute("FRIENDS");
                      else if (n.type === "MEMORY") setActiveRoute("MEMORIES");
                      else setActiveRoute("HOME");
                      setOpenMenu(null);
                    }}
                    className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                  >
                    <img
                      src={n.actorAvatar}
                      alt={n.actorName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div className="flex-1 text-xs">
                      <span className="font-semibold">{n.actorName}</span> {n.message}
                    </div>
                    {!n.isRead && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#1877F2]" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {openMenu === "ACCOUNT" && viewer && (
            <div className="fb-card absolute top-13 right-0 z-50 w-[330px] p-3 shadow-2xl">
              <button
                type="button"
                onClick={() => {
                  openProfile(viewer.userId);
                  setOpenMenu(null);
                }}
                className="fb-card fb-hover mb-2 flex w-full cursor-pointer items-center gap-3 p-2.5 text-left"
              >
                <img
                  src={viewer.avatarUrl}
                  alt={viewer.displayName}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-sm font-bold">{viewer.displayName}</div>
                  <div className="text-xs text-[#1877F2]">See your profile</div>
                </div>
              </button>

              {/* Page Identity Switcher */}
              {(data?.pages ?? []).filter((p) => p.ownerId === viewer.userId).length > 0 && (
                <div className="mb-2 border-b border-[var(--fb-divider)] pb-2">
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-[var(--fb-text-secondary)]">
                    Switch Identity (Personal / Page)
                  </p>
                  {data?.actingAsPageId && (
                    <button
                      type="button"
                      onClick={() => {
                        void mutateApi("/api/auth", {
                          action: "switch_identity",
                          pageId: null,
                        });
                        setOpenMenu(null);
                      }}
                      className="fb-hover flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left text-xs font-semibold text-[#1877F2]"
                    >
                      Switch back to {viewer.displayName}
                    </button>
                  )}
                  {(data?.pages ?? [])
                    .filter((p) => p.ownerId === viewer.userId)
                    .map((pg) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => {
                          void mutateApi("/api/auth", {
                            action: "switch_identity",
                            pageId: pg.id,
                          });
                          setOpenMenu(null);
                        }}
                        className="fb-hover flex w-full cursor-pointer items-center justify-between rounded-lg p-2 text-left text-sm"
                      >
                        <span className="flex items-center gap-2">
                          <img src={pg.avatarUrl} alt={pg.name} className="h-6 w-6 rounded-full" />
                          <span>{pg.name}</span>
                        </span>
                        {data?.actingAsPageId === pg.id && (
                          <span className="text-xs font-semibold text-[#1877F2]">Active</span>
                        )}
                      </button>
                    ))}
                </div>
              )}

              <div className="space-y-1 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("SETTINGS");
                    setOpenMenu(null);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                >
                  <Settings className="h-5 w-5" />
                  <span>Settings &amp; Privacy</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="fb-hover flex w-full cursor-pointer items-center justify-between rounded-lg p-2 text-left"
                >
                  <span className="flex items-center gap-3">
                    {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                    <span>Display &amp; Accessibility</span>
                  </span>
                  <span className="rounded-full bg-[#1877F2]/15 px-2 py-0.5 text-xs font-semibold text-[#1877F2]">
                    {theme === "dark" ? "Dark" : "Light"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("SAVED");
                    setOpenMenu(null);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                >
                  <Bookmark className="h-5 w-5" />
                  <span>Saved Collections</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(true);
                    setOpenMenu(null);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                >
                  <Users className="h-5 w-5" />
                  <span>Switch Account / Auth</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute("SETTINGS");
                    setOpenMenu(null);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
                >
                  <HelpCircle className="h-5 w-5" />
                  <span>Help &amp; Support</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void mutateApi("/api/auth", { action: "logout" }).then(() =>
                      setAuthModalOpen(true)
                    );
                    setOpenMenu(null);
                  }}
                  className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left text-rose-500"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
