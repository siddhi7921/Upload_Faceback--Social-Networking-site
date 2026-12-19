export type AudienceVisibility =
  | "PUBLIC"
  | "FRIENDS"
  | "FRIENDS_EXCEPT"
  | "SPECIFIC_FRIENDS"
  | "ONLY_ME";

export type ReactionType =
  | "LIKE"
  | "LOVE"
  | "CARE"
  | "HAHA"
  | "WOW"
  | "SAD"
  | "ANGRY";

export type FriendTier =
  | "STANDARD"
  | "CLOSE_FRIEND"
  | "ACQUAINTANCE"
  | "RESTRICTED";

export type FriendshipStatus = "NONE" | "PENDING_SENT" | "PENDING_RECEIVED" | "ACCEPTED";

export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  coverUrl: string;
  coverPositionY: number;
  bio: string;
  pronouns: string;
  workplace: string;
  roleTitle: string;
  education: string;
  currentCity: string;
  hometown: string;
  relationship: string;
  website: string;
  hobbies: string[];
  travelPlans: string[];
  favoriteQuotes: string;
  featuredPhotos: string[];
  dateOfBirth: string;
  gender: string;
  isOnline: boolean;
  showActiveStatus: boolean;
  twoFactorEnabled: boolean;
  defaultPostAudience: AudienceVisibility;
  profileVisibility: AudienceVisibility;
  isDeactivated: boolean;
  friendCount: number;
  followerCount: number;
  friendshipStatus?: FriendshipStatus;
  friendTier?: FriendTier;
  isFavorite?: boolean;
  isFollowing?: boolean;
  mutualFriendCount?: number;
}

export interface PostMediaItem {
  id: string;
  url: string;
  mediaType: "IMAGE" | "VIDEO" | "GIF";
  caption: string;
}

export interface CommentNode {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorBadge?: string;
  parentCommentId?: string | null;
  content: string;
  mediaUrl?: string;
  isPinned: boolean;
  reactionCount: number;
  viewerReaction?: ReactionType | null;
  createdAt: string;
  replies: CommentNode[];
}

export interface PollOption {
  id: string;
  label: string;
  voterIds: string[];
}

export interface PostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  authorVerified?: boolean;
  pageId?: string | null;
  pageName?: string | null;
  groupId?: string | null;
  groupName?: string | null;
  content: string;
  backgroundPreset?: string | null;
  feelingActivity?: string | null;
  checkInLocation?: string | null;
  taggedUsers: Array<{ id: string; name: string }>;
  audience: AudienceVisibility;
  excludedUserIds: string[];
  allowedUserIds: string[];
  media: PostMediaItem[];
  linkPreview?: {
    url: string;
    title: string;
    description: string;
    image?: string;
  } | null;
  poll?: {
    question: string;
    options: PollOption[];
  } | null;
  lifeEvent?: {
    title: string;
    icon: string;
  } | null;
  sharedPost?: PostItem | null;
  reactions: Record<string, ReactionType>; // userId -> ReactionType
  comments: CommentNode[];
  shareCount: number;
  isPinned: boolean;
  isSaved: boolean;
  notificationsOn: boolean;
  isMemoryYearsAgo?: number;
  createdAt: string;
}

export interface StoryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  mediaUrl?: string;
  mediaType: "IMAGE" | "VIDEO" | "TEXT";
  text?: string;
  gradient?: string;
  fontStyle: string;
  sticker?: string;
  musicTrack?: string;
  audience: AudienceVisibility;
  viewerIds: string[];
  reactions: Record<string, ReactionType>;
  createdAt: string;
  expiresAt: string;
}

export interface ReelItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  videoUrl: string;
  posterUrl: string;
  caption: string;
  audioTrack: string;
  durationSec: number;
  reactions: Record<string, ReactionType>;
  comments: CommentNode[];
  shareCount: number;
  isSaved: boolean;
  isFollowingAuthor: boolean;
  createdAt: string;
}

export interface GroupItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverUrl: string;
  privacy: "PUBLIC" | "PRIVATE";
  visibility: "VISIBLE" | "HIDDEN";
  rules: string[];
  flaggedKeywords: string[];
  requirePostApproval: boolean;
  memberCount: number;
  viewerRole: "ADMIN" | "MODERATOR" | "TOP_CONTRIBUTOR" | "MEMBER" | "NONE";
  viewerStatus: "APPROVED" | "PENDING" | "NONE";
  members: Array<{
    userId: string;
    name: string;
    avatar: string;
    role: "ADMIN" | "MODERATOR" | "TOP_CONTRIBUTOR" | "MEMBER";
    status: "APPROVED" | "PENDING";
  }>;
  events: Array<{ id: string; title: string; date: string; location: string }>;
  files: Array<{ id: string; name: string; size: string; uploadedBy: string }>;
  createdAt: string;
}

export interface PageItem {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  category: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  website: string;
  email: string;
  phone: string;
  followerCount: number;
  likeCount: number;
  isFollowing: boolean;
  reviews: Array<{ id: string; authorName: string; rating: number; comment: string; createdAt: string }>;
  services: Array<{ id: string; title: string; price: string; description: string }>;
  insights: {
    postReach: number;
    engagement: number;
    followerGrowthPct: number;
  };
  createdAt: string;
}

export interface MarketplaceListingItem {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  sellerJoinedYear: number;
  title: string;
  priceCents: number;
  currency: string;
  category: string;
  condition: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
  description: string;
  location: string;
  radiusKm: number;
  imageUrls: string[];
  isSold: boolean;
  isSaved: boolean;
  createdAt: string;
}

export interface EventItem {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  title: string;
  description: string;
  coverUrl: string;
  format: "IN_PERSON" | "ONLINE";
  location: string;
  startsAt: string;
  goingCount: number;
  interestedCount: number;
  viewerRsvp: "GOING" | "INTERESTED" | "CANT_GO" | "NONE";
  discussionPosts: Array<{ id: string; authorName: string; authorAvatar: string; text: string; createdAt: string }>;
  createdAt: string;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  attachmentUrl?: string;
  attachmentType?: "IMAGE" | "VIDEO" | "FILE" | "VOICE";
  replyTo?: { id: string; senderName: string; content: string } | null;
  sharedListing?: { id: string; title: string; priceCents: number; imageUrl: string } | null;
  sharedPost?: { id: string; authorName: string; content: string } | null;
  reactions: Record<string, string>; // userId -> emoji
  seenByIds: string[];
  createdAt: string;
}

export interface ConversationItem {
  id: string;
  title: string;
  isGroup: boolean;
  themeColor: string;
  defaultEmoji: string;
  participantIds: string[];
  participants: Array<{ id: string; name: string; avatar: string; isOnline: boolean }>;
  isMuted: boolean;
  isArchived: boolean;
  typingUserIds: string[];
  unreadCount: number;
  messages: MessageItem[];
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  type:
    | "REACTION"
    | "COMMENT"
    | "MENTION"
    | "FRIEND_REQUEST"
    | "FRIEND_ACCEPTED"
    | "GROUP_POST"
    | "EVENT_INVITE"
    | "MEMORY";
  entityType: string;
  entityId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SavedCollectionItem {
  id: string;
  name: string;
  items: Array<{
    id: string;
    kind: "POST" | "REEL" | "LISTING";
    refId: string;
    title: string;
    subtitle: string;
    thumbnail: string;
    savedAt: string;
  }>;
}

export interface ActivityLogItem {
  id: string;
  userId: string;
  action: string;
  target: string;
  summary: string;
  createdAt: string;
}

export interface ActiveSessionRecord {
  id: string;
  deviceName: string;
  location: string;
  ipAddress: string;
  lastSeenAt: string;
  isCurrent: boolean;
}
