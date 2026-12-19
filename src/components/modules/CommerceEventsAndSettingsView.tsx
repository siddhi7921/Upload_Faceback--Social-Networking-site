"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Bookmark,
  Calendar,
  Clock,
  FolderPlus,
  Laptop,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Share2,
  Shield,
  ShieldBan,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useFaceback } from "@/components/providers/FacebackProviders";
import { PostCard } from "@/components/feed/PostCard";
import type { AudienceVisibility, MarketplaceListingItem } from "@/types/social";

const CATEGORIES = [
  "All",
  "Vehicles",
  "Property Rentals",
  "Apparel",
  "Electronics",
  "Home Goods",
  "Classifieds",
  "Free Stuff",
];

export function MarketplaceView() {
  const { data, mutateApi, messageUser } = useFaceback();
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [sortBy, setSortBy] = useState<"NEWEST" | "LOW_HIGH" | "HIGH_LOW">("NEWEST");
  const [selectedListing, setSelectedListing] = useState<MarketplaceListingItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [priceDollars, setPriceDollars] = useState("150");
  const [newCategory, setNewCategory] = useState("Electronics");
  const [condition, setCondition] = useState("LIKE_NEW");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("Kolkata, India");
  const [photoUrlsText, setPhotoUrlsText] = useState("");

  const filtered = useMemo(() => {
    const minC = minPrice ? Number(minPrice) * 100 : 0;
    const maxC = maxPrice ? Number(maxPrice) * 100 : Number.MAX_SAFE_INTEGER;
    return (data?.listings ?? [])
      .filter((l) => (category === "All" ? true : l.category === category))
      .filter((l) => l.priceCents >= minC && l.priceCents <= maxC)
      .filter((l) =>
        locationQuery.trim()
          ? l.location.toLowerCase().includes(locationQuery.toLowerCase())
          : true
      )
      .sort((a, b) => {
        if (sortBy === "LOW_HIGH") return a.priceCents - b.priceCents;
        if (sortBy === "HIGH_LOW") return b.priceCents - a.priceCents;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [data?.listings, category, minPrice, maxPrice, locationQuery, sortBy]);

  return (
    <div className="mx-auto grid max-w-[1260px] gap-4 pb-16 lg:grid-cols-[260px_1fr]">
      {/* Filter Sidebar */}
      <aside className="fb-card h-fit space-y-4 p-4 text-sm">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Store className="h-5 w-5 text-[#1877F2]" /> Marketplace
          </h2>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1877F2] px-2.5 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Sell
          </button>
        </div>

        <div className="space-y-2 border-t border-[var(--fb-divider)] pt-3 text-xs">
          <p className="font-bold uppercase text-[var(--fb-text-secondary)]">Filters</p>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min $"
              className="fb-input rounded px-2 py-1.5 outline-none"
            />
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max $"
              className="fb-input rounded px-2 py-1.5 outline-none"
            />
          </div>
          <input
            type="text"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            placeholder="Location filter..."
            className="fb-input w-full rounded px-2.5 py-1.5 outline-none"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "NEWEST" | "LOW_HIGH" | "HIGH_LOW")}
            className="fb-input w-full rounded px-2 py-1.5 outline-none"
          >
            <option value="NEWEST">Sort: Newly listed</option>
            <option value="LOW_HIGH">Price: Low to high</option>
            <option value="HIGH_LOW">Price: High to low</option>
          </select>
        </div>

        <div className="space-y-1 border-t border-[var(--fb-divider)] pt-3 text-xs font-semibold">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`block w-full cursor-pointer rounded-lg px-2.5 py-2 text-left ${
                category === cat ? "bg-[#1877F2]/12 text-[#1877F2]" : "fb-hover"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </aside>

      {/* Listings Grid */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedListing(item)}
            className="fb-card cursor-pointer overflow-hidden transition-transform hover:-translate-y-0.5"
          >
            <img
              src={item.imageUrls[0]}
              alt={item.title}
              className="h-48 w-full object-cover"
            />
            <div className="p-3">
              <div className="text-base font-bold">
                {item.priceCents === 0 ? "Free" : `$${(item.priceCents / 100).toLocaleString()}`}
              </div>
              <div className="truncate text-sm font-medium">{item.title}</div>
              <div className="mt-1 flex items-center gap-1 text-xs text-[var(--fb-text-secondary)]">
                <MapPin className="h-3.5 w-3.5" /> {item.location}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Listing Detail Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="fb-card grid max-h-[90vh] w-full max-w-[780px] overflow-hidden md:grid-cols-[1.2fr_1fr]">
            <div className="bg-black">
              <img
                src={selectedListing.imageUrls[0]}
                alt={selectedListing.title}
                className="h-full max-h-[480px] w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between p-5 text-sm">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold">{selectedListing.title}</h3>
                    <div className="text-xl font-extrabold text-[#1877F2]">
                      {selectedListing.priceCents === 0
                        ? "Free"
                        : `$${(selectedListing.priceCents / 100).toLocaleString()}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedListing(null)}
                    className="fb-input cursor-pointer rounded-full p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-xs text-[var(--fb-text-secondary)]">
                  Condition: {selectedListing.condition.replace("_", " ")} • {selectedListing.location}
                </div>
                <p>{selectedListing.description}</p>

                <div className="fb-input flex items-center gap-3 rounded-xl p-3">
                  <img
                    src={selectedListing.sellerAvatar}
                    alt={selectedListing.sellerName}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-bold">{selectedListing.sellerName}</div>
                    <div className="text-xs text-[var(--fb-text-secondary)]">
                      Joined Faceback in {selectedListing.sellerJoinedYear}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await messageUser(
                      selectedListing.sellerId,
                      `Hi, is "${selectedListing.title}" still available?`,
                      selectedListing.id
                    );
                    setSelectedListing(null);
                  }}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1877F2] py-2.5 font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" /> Message Seller
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void mutateApi("/api/social-hub", {
                      action: "toggle_save_listing",
                      listingId: selectedListing.id,
                    })
                  }
                  className="fb-input cursor-pointer rounded-lg px-3 py-2"
                  title="Save listing"
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await mutateApi("/api/social-hub", {
                action: "create_listing",
                title,
                priceDollars: Number(priceDollars),
                category: newCategory,
                condition,
                description,
                location,
                imageUrls: photoUrlsText
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 10),
              });
              setTitle("");
              setDescription("");
              setCreateOpen(false);
            }}
            className="fb-card w-full max-w-[460px] space-y-3 p-5 text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h3 className="flex items-center gap-2 font-bold">
                <ShoppingBag className="h-4 w-4 text-[#1877F2]" /> Create Marketplace Listing
              </h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="fb-input rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Item Title" required className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={priceDollars} onChange={(e) => setPriceDollars(e.target.value)} placeholder="Price (USD)" required className="fb-input rounded-lg px-3 py-2 outline-none" />
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="fb-input rounded-lg px-2 py-2 outline-none">
                {CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={condition} onChange={(e) => setCondition(e.target.value)} className="fb-input rounded-lg px-2 py-2 outline-none">
                <option value="NEW">New</option>
                <option value="LIKE_NEW">Like New</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
              </select>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="fb-input rounded-lg px-3 py-2 outline-none" />
            </div>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" required className="fb-input w-full rounded-lg p-2.5 outline-none" />
            <textarea rows={2} value={photoUrlsText} onChange={(e) => setPhotoUrlsText(e.target.value)} placeholder="Photo URLs (up to 10, one per line)" className="fb-input w-full rounded-lg p-2.5 text-xs outline-none" />
            <button type="submit" className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2 font-semibold text-white">
              Publish Listing
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function EventsView() {
  const { data, mutateApi } = useFaceback();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<"IN_PERSON" | "ONLINE">("IN_PERSON");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  return (
    <div className="mx-auto max-w-[920px] space-y-4 pb-16">
      <div className="fb-card flex items-center justify-between p-4">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Calendar className="h-6 w-6 text-[#F33E58]" /> Events
        </h1>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1877F2] px-3.5 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create Event
        </button>
      </div>

      {(data?.events ?? []).map((ev) => (
        <div key={ev.id} className="fb-card overflow-hidden">
          <img src={ev.coverUrl} alt={ev.title} className="h-44 w-full object-cover" />
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase text-[#F33E58]">
                  {new Date(ev.startsAt).toLocaleString()} • {ev.format.replace("_", " ")}
                </div>
                <h2 className="text-xl font-bold">{ev.title}</h2>
                <div className="text-xs text-[var(--fb-text-secondary)]">
                  {ev.location} • Hosted by {ev.hostName} • {ev.goingCount} going •{" "}
                  {ev.interestedCount} interested
                </div>
              </div>
              <div className="flex gap-1.5 text-xs font-semibold">
                {(["GOING", "INTERESTED", "CANT_GO"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() =>
                      void mutateApi("/api/social-hub", {
                        action: "rsvp_event",
                        eventId: ev.id,
                        status,
                      })
                    }
                    className={`cursor-pointer rounded-lg px-3 py-1.5 ${
                      ev.viewerRsvp === status ? "bg-[#1877F2] text-white" : "fb-input"
                    }`}
                  >
                    {status === "GOING" ? "Going" : status === "INTERESTED" ? "Interested" : "Can't Go"}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-sm">{ev.description}</p>

            {/* Discussion Wall */}
            <div className="border-t border-[var(--fb-divider)] pt-3 text-xs">
              <div className="mb-2 font-bold">Event Discussion</div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const text = commentMap[ev.id] ?? "";
                  if (!text.trim()) return;
                  await mutateApi("/api/social-hub", {
                    action: "event_discussion",
                    eventId: ev.id,
                    text: text.trim(),
                  });
                  setCommentMap((prev) => ({ ...prev, [ev.id]: "" }));
                }}
                className="mb-2 flex gap-2"
              >
                <input
                  type="text"
                  value={commentMap[ev.id] ?? ""}
                  onChange={(e) => setCommentMap((prev) => ({ ...prev, [ev.id]: e.target.value }))}
                  placeholder="Post in event discussion..."
                  className="fb-input flex-1 rounded-full px-3 py-1.5 outline-none"
                />
                <button type="submit" className="cursor-pointer rounded-full bg-[#1877F2] px-3 font-semibold text-white">
                  Post
                </button>
              </form>
              <div className="space-y-1.5">
                {ev.discussionPosts.map((d) => (
                  <div key={d.id} className="fb-input rounded-lg p-2">
                    <strong>{d.authorName}:</strong> {d.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await mutateApi("/api/social-hub", {
                action: "create_event",
                title,
                format,
                location,
                description,
              });
              setTitle("");
              setLocation("");
              setDescription("");
              setCreateOpen(false);
            }}
            className="fb-card w-full max-w-[420px] space-y-3 p-5 text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--fb-divider)] pb-2">
              <h3 className="font-bold">Create Event</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="fb-input rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event Name" required className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <select value={format} onChange={(e) => setFormat(e.target.value as "IN_PERSON" | "ONLINE")} className="fb-input w-full rounded-lg px-3 py-2 outline-none">
              <option value="IN_PERSON">In-Person</option>
              <option value="ONLINE">Online</option>
            </select>
            <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location or Stream URL" required className="fb-input w-full rounded-lg px-3 py-2 outline-none" />
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Event details..." className="fb-input w-full rounded-lg p-2.5 outline-none" />
            <button type="submit" className="w-full cursor-pointer rounded-lg bg-[#1877F2] py-2 font-semibold text-white">
              Publish Event
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function MemoriesView() {
  const { data, mutateApi } = useFaceback();
  const memories = (data?.posts ?? []).filter((p) => Boolean(p.isMemoryYearsAgo));

  return (
    <div className="mx-auto max-w-[680px] space-y-4 pb-16">
      <div className="fb-card flex items-center justify-between p-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <Clock className="h-6 w-6 text-[#1877F2]" /> On This Day • Memories
          </h1>
          <p className="text-xs text-[var(--fb-text-secondary)]">
            Look back at your posts and milestones from previous years.
          </p>
        </div>
      </div>

      {memories.map((post) => (
        <div key={post.id} className="space-y-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                void mutateApi("/api/posts", {
                  action: "share_post",
                  postId: post.id,
                  content: `Looking back ${post.isMemoryYearsAgo} years ago today!`,
                })
              }
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1877F2] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Share2 className="h-3.5 w-3.5" /> Reshare Memory
            </button>
          </div>
          <PostCard post={post} />
        </div>
      ))}
    </div>
  );
}

export function SavedView() {
  const { data, mutateApi } = useFaceback();
  const collections = data?.savedCollections ?? [];
  const [newColName, setNewColName] = useState("");

  return (
    <div className="mx-auto max-w-[920px] space-y-4 pb-16">
      <div className="fb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Bookmark className="h-6 w-6 text-purple-500" /> Saved Collections
        </h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newColName.trim()) return;
            await mutateApi("/api/social-hub", {
              action: "create_collection",
              name: newColName.trim(),
            });
            setNewColName("");
          }}
          className="flex gap-2 text-xs"
        >
          <input
            type="text"
            value={newColName}
            onChange={(e) => setNewColName(e.target.value)}
            placeholder="New collection name..."
            className="fb-input rounded-lg px-3 py-1.5 outline-none"
          />
          <button
            type="submit"
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1877F2] px-3 py-1.5 font-semibold text-white"
          >
            <FolderPlus className="h-4 w-4" /> Create
          </button>
        </form>
      </div>

      {collections.map((col) => (
        <div key={col.id} className="fb-card space-y-3 p-4">
          <h3 className="font-bold">
            {col.name} ({col.items.length})
          </h3>
          {col.items.length === 0 ? (
            <p className="text-xs text-[var(--fb-text-secondary)]">No saved items in this collection yet.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {col.items.map((item) => (
                <div key={item.id} className="fb-input flex items-center gap-3 rounded-xl p-2.5">
                  <img src={item.thumbnail} alt={item.title} className="h-16 w-16 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{item.title}</div>
                    <div className="truncate text-xs text-[var(--fb-text-secondary)]">{item.subtitle}</div>
                    <span className="text-[10px] font-bold uppercase text-[#1877F2]">{item.kind}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function SettingsView() {
  const { data, mutateApi, theme, toggleTheme } = useFaceback();
  const viewer = data?.viewer;
  const [logFilter, setLogFilter] = useState("ALL");

  if (!viewer) return null;

  const logs = (data?.activityLogs ?? []).filter((l) =>
    logFilter === "ALL" ? true : l.action === logFilter
  );

  return (
    <div className="mx-auto max-w-[880px] space-y-4 pb-16 text-sm">
      <div className="fb-card p-5">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Shield className="h-6 w-6 text-[#1877F2]" /> Settings &amp; Privacy Center
        </h1>
        <p className="text-xs text-[var(--fb-text-secondary)]">
          Control audience defaults, Two-Factor Authentication (2FA), active sessions, blocks, and activity history.
        </p>
      </div>

      {/* Privacy & Security Controls */}
      <div className="fb-card space-y-4 p-5">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Lock className="h-4 w-4 text-[#1877F2]" /> Privacy &amp; Security
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="fb-input flex items-center justify-between rounded-xl p-3">
            <span>Profile Visibility</span>
            <select
              value={viewer.profileVisibility}
              onChange={(e) =>
                void mutateApi("/api/social-hub", {
                  action: "update_settings",
                  profileVisibility: e.target.value as AudienceVisibility,
                })
              }
              className="bg-transparent font-semibold outline-none"
            >
              <option value="PUBLIC">Public</option>
              <option value="FRIENDS">Friends</option>
              <option value="ONLY_ME">Only Me</option>
            </select>
          </label>

          <label className="fb-input flex items-center justify-between rounded-xl p-3">
            <span>Default Post Audience</span>
            <select
              value={viewer.defaultPostAudience}
              onChange={(e) =>
                void mutateApi("/api/social-hub", {
                  action: "update_settings",
                  defaultPostAudience: e.target.value as AudienceVisibility,
                })
              }
              className="bg-transparent font-semibold outline-none"
            >
              <option value="PUBLIC">Public</option>
              <option value="FRIENDS">Friends</option>
              <option value="ONLY_ME">Only Me</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              void mutateApi("/api/social-hub", {
                action: "update_settings",
                twoFactorEnabled: !viewer.twoFactorEnabled,
              })
            }
            className="fb-input flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-semibold"
          >
            <span>Two-Factor Authentication (2FA):</span>
            <span className={viewer.twoFactorEnabled ? "text-emerald-500" : "text-amber-500"}>
              {viewer.twoFactorEnabled ? "Enabled" : "Disabled"}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              void mutateApi("/api/social-hub", {
                action: "update_settings",
                showActiveStatus: !viewer.showActiveStatus,
              })
            }
            className="fb-input flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-semibold"
          >
            <span>Active Green Dot Status:</span>
            <span className={viewer.showActiveStatus ? "text-emerald-500" : "text-gray-400"}>
              {viewer.showActiveStatus ? "Visible" : "Hidden"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="fb-input cursor-pointer rounded-xl px-4 py-2.5 font-semibold"
          >
            Theme: {theme === "dark" ? "Dark Mode (#18191A)" : "Light Mode (#F0F2F5)"}
          </button>
        </div>
      </div>

      {/* Active Login Sessions */}
      <div className="fb-card space-y-3 p-5">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Laptop className="h-4 w-4 text-[#1877F2]" /> Active Login Sessions
        </h2>
        {(data?.activeSessions ?? []).map((s) => (
          <div key={s.id} className="fb-input flex items-center justify-between rounded-xl p-3">
            <div>
              <div className="font-bold">
                {s.deviceName} {s.isCurrent && <span className="text-xs text-emerald-500">(Current)</span>}
              </div>
              <div className="text-xs text-[var(--fb-text-secondary)]">
                {s.location} • IP {s.ipAddress}
              </div>
            </div>
            {!s.isCurrent && (
              <button
                type="button"
                onClick={() =>
                  void mutateApi("/api/social-hub", {
                    action: "update_settings",
                    revokeSessionId: s.id,
                  })
                }
                className="cursor-pointer rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-500"
              >
                Log Out Device
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Blocked Users */}
      <div className="fb-card space-y-3 p-5">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <ShieldBan className="h-4 w-4 text-rose-500" /> Blocked Users ({data?.blockedUsers.length ?? 0})
        </h2>
        <div className="flex flex-wrap gap-2">
          {(data?.profiles ?? [])
            .filter((p) => p.userId !== viewer.userId)
            .map((p) => (
              <button
                key={p.userId}
                type="button"
                onClick={() =>
                  void mutateApi("/api/friends", {
                    action: "block",
                    targetUserId: p.userId,
                  })
                }
                className="fb-input cursor-pointer rounded-full px-3 py-1 text-xs"
              >
                Block {p.displayName}
              </button>
            ))}
        </div>
        {(data?.blockedUsers ?? []).map((bu) => (
          <div key={bu.userId} className="fb-input flex items-center justify-between rounded-xl p-2.5">
            <span className="font-semibold">{bu.displayName}</span>
            <button
              type="button"
              onClick={() =>
                void mutateApi("/api/friends", {
                  action: "unblock",
                  targetUserId: bu.userId,
                })
              }
              className="cursor-pointer rounded bg-[#1877F2] px-3 py-1 text-xs font-semibold text-white"
            >
              Unblock
            </button>
          </div>
        ))}
      </div>

      {/* Filterable Activity Log */}
      <div className="fb-card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Activity className="h-4 w-4 text-[#1877F2]" /> Activity Log
          </h2>
          <div className="flex gap-1.5 text-xs font-semibold">
            {(["ALL", "POST", "REACTION", "COMMENT"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLogFilter(f)}
                className={`cursor-pointer rounded-full px-3 py-1 ${
                  logFilter === f ? "bg-[#1877F2] text-white" : "fb-input"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5 text-xs">
          {logs.map((log) => (
            <div key={log.id} className="fb-input flex items-center justify-between rounded-lg p-2.5">
              <span>{log.summary}</span>
              <span className="text-[var(--fb-text-secondary)]">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Account Deactivation */}
      <div className="fb-card flex items-center justify-between p-5">
        <div>
          <div className="font-bold text-rose-500">Account Deactivation &amp; Ownership</div>
          <div className="text-xs text-[var(--fb-text-secondary)]">
            Temporarily deactivate your profile visibility across search and feeds.
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            void mutateApi("/api/social-hub", {
              action: "update_settings",
              isDeactivated: !viewer.isDeactivated,
            })
          }
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-500"
        >
          <Trash2 className="h-4 w-4" />
          {viewer.isDeactivated ? "Reactivate Account" : "Deactivate Account"}
        </button>
      </div>
    </div>
  );
}
