"use client";

import React from "react";
import {
  Bell,
  Bookmark,
  Calendar,
  Clock,
  Flag,
  Gamepad2,
  Gift,
  Home,
  Menu,
  MessageCircle,
  Settings,
  Store,
  Tv,
  Users,
} from "lucide-react";
import { type ActiveRoute, useFaceback } from "@/components/providers/FacebackProviders";

export function LeftNavigationRail() {
  const { data, activeRoute, setActiveRoute, openProfile } = useFaceback();
  const viewer = data?.viewer;

  const navItems: Array<{ id: ActiveRoute; label: string; icon: React.ReactNode; color: string }> = [
    { id: "FRIENDS", label: "Friends", icon: <Users className="h-5 w-5" />, color: "text-[#1877F2]" },
    { id: "MEMORIES", label: "Memories", icon: <Clock className="h-5 w-5" />, color: "text-sky-500" },
    { id: "SAVED", label: "Saved", icon: <Bookmark className="h-5 w-5" />, color: "text-purple-500" },
    { id: "GROUPS", label: "Groups", icon: <Users className="h-5 w-5" />, color: "text-cyan-500" },
    { id: "REELS", label: "Reels", icon: <Tv className="h-5 w-5" />, color: "text-rose-500" },
    { id: "WATCH", label: "Watch & Live", icon: <Tv className="h-5 w-5" />, color: "text-blue-500" },
    { id: "MARKETPLACE", label: "Marketplace", icon: <Store className="h-5 w-5" />, color: "text-emerald-500" },
    { id: "EVENTS", label: "Events", icon: <Calendar className="h-5 w-5" />, color: "text-red-500" },
    { id: "PAGES", label: "Pages", icon: <Flag className="h-5 w-5" />, color: "text-orange-500" },
    { id: "GAMING", label: "Gaming", icon: <Gamepad2 className="h-5 w-5" />, color: "text-indigo-500" },
    { id: "MESSAGES", label: "Messenger", icon: <MessageCircle className="h-5 w-5" />, color: "text-violet-500" },
    { id: "SETTINGS", label: "Settings & Privacy", icon: <Settings className="h-5 w-5" />, color: "text-[var(--fb-text-secondary)]" },
  ];

  return (
    <aside className="sticky top-[72px] hidden h-[calc(100vh-80px)] w-[280px] shrink-0 overflow-y-auto pr-2 xl:block">
      {viewer && (
        <button
          type="button"
          onClick={() => openProfile(viewer.userId)}
          className="fb-hover mb-1 flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left"
        >
          <img
            src={viewer.avatarUrl}
            alt={viewer.displayName}
            className="h-9 w-9 rounded-full object-cover"
          />
          <span className="text-[15px] font-semibold">{viewer.displayName}</span>
        </button>
      )}

      <div className="space-y-0.5">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveRoute(item.id)}
            className={`fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2.5 text-left text-[15px] font-medium ${
              activeRoute === item.id ? "bg-[#1877F2]/10 text-[#1877F2]" : ""
            }`}
          >
            <span className={item.color}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}

export function RightContactsRail() {
  const { data, messageUser, setActiveRoute } = useFaceback();
  const viewerId = data?.viewer.userId;
  const contacts = (data?.profiles ?? []).filter((p) => p.userId !== viewerId);
  const birthdayFriends = contacts.filter((c) => {
    const mmdd = `-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
    return c.dateOfBirth.endsWith(mmdd);
  });

  return (
    <aside className="sticky top-[72px] hidden h-[calc(100vh-80px)] w-[300px] shrink-0 overflow-y-auto pl-2 lg:block">
      {/* Sponsored */}
      <div className="mb-4 border-b border-[var(--fb-divider)] pb-4">
        <p className="mb-2 text-sm font-semibold text-[var(--fb-text-secondary)]">
          Sponsored
        </p>
        <div className="fb-hover flex cursor-pointer items-center gap-3 rounded-lg p-2" onClick={() => setActiveRoute("PAGES")}>
          <img
            src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=300&q=80"
            alt="Siddhi AI Lab"
            className="h-20 w-24 rounded-lg object-cover"
          />
          <div>
            <div className="text-sm font-semibold">Siddhi AI Lab</div>
            <div className="text-xs text-[var(--fb-text-secondary)]">github.com/siddhi7921</div>
          </div>
        </div>
      </div>

      {/* Birthdays */}
      {birthdayFriends.length > 0 && (
        <div className="mb-4 border-b border-[var(--fb-divider)] pb-4">
          <p className="mb-2 text-sm font-semibold text-[var(--fb-text-secondary)]">
            Birthdays
          </p>
          {birthdayFriends.map((b) => (
            <button
              key={b.userId}
              type="button"
              onClick={() => void messageUser(b.userId, `Happy Birthday ${b.firstName}! 🎂🎉`)}
              className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left text-sm"
            >
              <Gift className="h-6 w-6 shrink-0 text-[#1877F2]" />
              <span>
                <strong>{b.displayName}</strong> has a birthday today. Send a wish!
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Online Contacts */}
      <div>
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-sm font-semibold text-[var(--fb-text-secondary)]">
            Contacts
          </p>
          <span className="text-xs text-[var(--fb-text-secondary)]">
            {contacts.filter((c) => c.isOnline).length} online
          </span>
        </div>
        <div className="space-y-1">
          {contacts.map((person) => (
            <button
              key={person.userId}
              type="button"
              onClick={() => void messageUser(person.userId)}
              className="fb-hover flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left text-sm"
            >
              <div className="relative">
                <img
                  src={person.avatarUrl}
                  alt={person.displayName}
                  className="h-9 w-9 rounded-full object-cover"
                />
                {person.isOnline && (
                  <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--fb-canvas)]" />
                )}
              </div>
              <span className="font-medium">{person.displayName}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

export function MobileBottomNav() {
  const { activeRoute, setActiveRoute, openProfile, data } = useFaceback();
  const unreadNotifs = (data?.notifications ?? []).filter((n) => !n.isRead).length;

  const items: Array<{ id: ActiveRoute; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: "HOME", label: "Home", icon: <Home className="h-5 w-5" /> },
    { id: "REELS", label: "Reels", icon: <Tv className="h-5 w-5" /> },
    { id: "FRIENDS", label: "Friends", icon: <Users className="h-5 w-5" /> },
    { id: "MARKETPLACE", label: "Market", icon: <Store className="h-5 w-5" /> },
    { id: "MESSAGES", label: "Chats", icon: <MessageCircle className="h-5 w-5" />, badge: unreadNotifs || undefined },
    { id: "SETTINGS", label: "Menu", icon: <Menu className="h-5 w-5" /> },
  ];

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-40 flex h-14 items-center justify-around border-t border-[var(--fb-divider)] bg-[var(--fb-card)] px-1 md:hidden">
      {items.map((item) => {
        const active = activeRoute === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === "SETTINGS" && data?.viewer && activeRoute === "SETTINGS") {
                openProfile(data.viewer.userId);
              } else {
                setActiveRoute(item.id);
              }
            }}
            className={`relative flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
              active ? "text-[#1877F2]" : "text-[var(--fb-text-secondary)]"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge ? (
              <span className="absolute top-0 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E41E3F] px-1 text-[9px] text-white">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => setActiveRoute("EVENTS")}
        className="hidden"
        aria-hidden
      >
        <Bell className="h-4 w-4" />
      </button>
    </nav>
  );
}
