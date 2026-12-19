"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActiveSessionRecord,
  ActivityLogItem,
  ConversationItem,
  EventItem,
  GroupItem,
  MarketplaceListingItem,
  NotificationItem,
  PageItem,
  PostItem,
  ReelItem,
  SavedCollectionItem,
  StoryItem,
  UserProfile,
} from "@/types/social";

export interface SearchResultsPayload {
  people: UserProfile[];
  posts: PostItem[];
  photos: Array<{ postId: string; authorName: string; id: string; url: string; caption: string }>;
  reels: ReelItem[];
  pages: PageItem[];
  groups: GroupItem[];
  marketplace: MarketplaceListingItem[];
  events: EventItem[];
}

export interface BootstrapPayload {
  viewer: UserProfile;
  actingAsPageId: string | null;
  accounts: UserProfile[];
  profiles: UserProfile[];
  blockedUsers: UserProfile[];
  posts: PostItem[];
  stories: StoryItem[];
  reels: ReelItem[];
  groups: GroupItem[];
  pages: PageItem[];
  listings: MarketplaceListingItem[];
  events: EventItem[];
  conversations: ConversationItem[];
  notifications: NotificationItem[];
  savedCollections: SavedCollectionItem[];
  activityLogs: ActivityLogItem[];
  activeSessions: ActiveSessionRecord[];
  searchHistory: string[];
  searchResults: SearchResultsPayload | null;
}

export type ActiveRoute =
  | "HOME"
  | "REELS"
  | "MARKETPLACE"
  | "GROUPS"
  | "GAMING"
  | "FRIENDS"
  | "PROFILE"
  | "MESSAGES"
  | "PAGES"
  | "EVENTS"
  | "MEMORIES"
  | "WATCH"
  | "SAVED"
  | "SETTINGS";

interface FacebackContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  data: BootstrapPayload | undefined;
  isLoading: boolean;
  refetchAll: () => Promise<void>;
  mutateApi: (endpoint: string, body: Record<string, unknown>) => Promise<unknown>;
  activeRoute: ActiveRoute;
  setActiveRoute: (route: ActiveRoute) => void;
  selectedProfileId: string | null;
  openProfile: (userId: string) => void;
  feedFilter: string;
  setFeedFilter: (filter: string) => void;
  openChatIds: string[];
  minimizedChatIds: string[];
  openChatWindow: (conversationId: string) => void;
  closeChatWindow: (conversationId: string) => void;
  toggleMinimizeChat: (conversationId: string) => void;
  messageUser: (userId: string, prefillText?: string, sharedListingId?: string) => Promise<void>;
  composerOpen: boolean;
  setComposerOpen: (open: boolean) => void;
  composerPresetMode: "POST" | "LIFE_EVENT" | "POLL" | null;
  setComposerPresetMode: (mode: "POST" | "LIFE_EVENT" | "POLL" | null) => void;
  storyCreatorOpen: boolean;
  setStoryCreatorOpen: (open: boolean) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  lightboxPost: PostItem | null;
  lightboxMediaIndex: number;
  openLightbox: (post: PostItem, index?: number) => void;
  closeLightbox: () => void;
}

const FacebackContext = createContext<FacebackContextValue | null>(null);

function FacebackInner({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>("HOME");
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [feedFilter, setFeedFilter] = useState<string>("ALL");
  const [openChatIds, setOpenChatIds] = useState<string[]>([]);
  const [minimizedChatIds, setMinimizedChatIds] = useState<string[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerPresetMode, setComposerPresetMode] = useState<"POST" | "LIFE_EVENT" | "POLL" | null>(null);
  const [storyCreatorOpen, setStoryCreatorOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [lightboxPost, setLightboxPost] = useState<PostItem | null>(null);
  const [lightboxMediaIndex, setLightboxMediaIndex] = useState(0);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("fb_theme") : null;
    if (saved === "dark" || saved === "light") {
      setTheme(saved);
      document.documentElement.classList.toggle("dark", saved === "dark");
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("fb_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const { data, isLoading, refetch } = useQuery<BootstrapPayload>({
    queryKey: ["faceback-bootstrap", feedFilter],
    queryFn: async () => {
      const res = await fetch(`/api/bootstrap?filter=${encodeURIComponent(feedFilter)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load Faceback state");
      return (await res.json()) as BootstrapPayload;
    },
    refetchInterval: 8000,
  });

  const refetchAll = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["faceback-bootstrap"] });
    await refetch();
  }, [queryClient, refetch]);

  const mutateApi = useCallback(
    async (endpoint: string, body: Record<string, unknown>) => {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        throw new Error(String(json.error ?? "Request failed"));
      }
      await refetchAll();
      return json;
    },
    [refetchAll]
  );

  const openChatWindow = useCallback((conversationId: string) => {
    setMinimizedChatIds((prev) => prev.filter((id) => id !== conversationId));
    setOpenChatIds((prev) => {
      if (prev.includes(conversationId)) return prev;
      return [...prev.slice(-2), conversationId];
    });
  }, []);

  const closeChatWindow = useCallback((conversationId: string) => {
    setOpenChatIds((prev) => prev.filter((id) => id !== conversationId));
    setMinimizedChatIds((prev) => prev.filter((id) => id !== conversationId));
  }, []);

  const toggleMinimizeChat = useCallback((conversationId: string) => {
    setMinimizedChatIds((prev) =>
      prev.includes(conversationId)
        ? prev.filter((id) => id !== conversationId)
        : [...prev, conversationId]
    );
  }, []);

  const messageUser = useCallback(
    async (targetUserId: string, prefillText?: string, sharedListingId?: string) => {
      const res = (await mutateApi("/api/messages", {
        action: "start_conversation",
        targetUserId,
        content: prefillText ?? "",
        sharedListingId,
      })) as { conversation?: ConversationItem };
      if (res.conversation?.id) {
        openChatWindow(res.conversation.id);
      }
    },
    [mutateApi, openChatWindow]
  );

  const openProfile = useCallback((userId: string) => {
    setSelectedProfileId(userId);
    setActiveRoute("PROFILE");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openLightbox = useCallback((post: PostItem, index = 0) => {
    setLightboxPost(post);
    setLightboxMediaIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxPost(null);
  }, []);

  useEffect(() => {
    if (!lightboxPost || !data?.posts) return;
    const updated = data.posts.find((p) => p.id === lightboxPost.id);
    if (updated) setLightboxPost(updated);
  }, [data?.posts, lightboxPost]);

  return (
    <FacebackContext.Provider
      value={{
        theme,
        toggleTheme,
        data,
        isLoading,
        refetchAll,
        mutateApi,
        activeRoute,
        setActiveRoute,
        selectedProfileId,
        openProfile,
        feedFilter,
        setFeedFilter,
        openChatIds,
        minimizedChatIds,
        openChatWindow,
        closeChatWindow,
        toggleMinimizeChat,
        messageUser,
        composerOpen,
        setComposerOpen,
        composerPresetMode,
        setComposerPresetMode,
        storyCreatorOpen,
        setStoryCreatorOpen,
        authModalOpen,
        setAuthModalOpen,
        lightboxPost,
        lightboxMediaIndex,
        openLightbox,
        closeLightbox,
      }}
    >
      {children}
    </FacebackContext.Provider>
  );
}

export function FacebackProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 4000, retry: 1 },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <FacebackInner>{children}</FacebackInner>
    </QueryClientProvider>
  );
}

export function useFaceback(): FacebackContextValue {
  const ctx = useContext(FacebackContext);
  if (!ctx) {
    throw new Error("useFaceback must be used inside FacebackProviders");
  }
  return ctx;
}
