import type { WisechFilter, WisechCategory } from "@/types";

// ─── App Constants ────────────────────────────────────────────────────────────

export const APP_NAME = "Mazo";
export const APP_TAGLINE = "Privacy-first. Your data stays yours.";
export const APP_VERSION = "1.0.0";

export const PSIPHON_URL = "https://psiphon.ca";

// ─── Wisech Categories ────────────────────────────────────────────────────────

export const WISECH_CATEGORY_COLORS: Record<WisechCategory, string> = {
  all: "#06b6d4",
  friends: "#a78bfa",
  public: "#34d399",
  tech: "#60a5fa",
  art: "#f472b6",
  music: "#fb923c",
  news: "#fbbf24",
  gaming: "#4ade80",
  science: "#818cf8",
  photography: "#f87171",
  writing: "#94a3b8",
};

export const DEFAULT_WISECH_FILTERS: WisechFilter[] = [
  { id: "w-all", label: "All", category: "all", active: true, color: WISECH_CATEGORY_COLORS.all },
  { id: "w-friends", label: "Friends", category: "friends", active: true, color: WISECH_CATEGORY_COLORS.friends },
  { id: "w-public", label: "Public", category: "public", active: true, color: WISECH_CATEGORY_COLORS.public },
  { id: "w-tech", label: "Tech", category: "tech", active: true, color: WISECH_CATEGORY_COLORS.tech },
  { id: "w-art", label: "Art", category: "art", active: true, color: WISECH_CATEGORY_COLORS.art },
  { id: "w-music", label: "Music", category: "music", active: true, color: WISECH_CATEGORY_COLORS.music },
  { id: "w-news", label: "News", category: "news", active: true, color: WISECH_CATEGORY_COLORS.news },
  { id: "w-gaming", label: "Gaming", category: "gaming", active: true, color: WISECH_CATEGORY_COLORS.gaming },
  { id: "w-science", label: "Science", category: "science", active: true, color: WISECH_CATEGORY_COLORS.science },
  { id: "w-photo", label: "Photography", category: "photography", active: true, color: WISECH_CATEGORY_COLORS.photography },
  { id: "w-writing", label: "Writing", category: "writing", active: true, color: WISECH_CATEGORY_COLORS.writing },
];

// ─── Moderation Banned Words ──────────────────────────────────────────────────

export const BANNED_WORDS: string[] = [
  "spam", "scam", "phishing", "malware", "hack", "exploit",
  "doxx", "dox", "swat", "bomb threat", "kill yourself",
  "kys", "die already", "i will find you", "your address",
];

export const FLAGGED_WORDS: string[] = [
  "hate", "slur", "violence", "threat", "attack",
];

// ─── Default User Data ────────────────────────────────────────────────────────

export const DEFAULT_USER_PROFILE = {
  displayName: "Anonymous",
  username: "",
  avatar: "",
  bio: "",
  theme: "dark" as const,
  accentColor: "#06b6d4",
  language: "en",
  showVpnBanner: true,
  createdAt: new Date().toISOString(),
};

export const DEFAULT_SUEE_DATA = {
  wisechFilters: DEFAULT_WISECH_FILTERS,
  mutedWords: [],
  blockedUsers: [],
  feedSortOrder: "newest" as const,
  contentWarningEnabled: true,
  nsfwBlocked: true,
};

// ─── Mock Posts (Seed Data) ───────────────────────────────────────────────────

export const MOCK_POSTS = [
  {
    id: "post-1",
    authorUsername: "nova_dev",
    authorDisplayName: "Nova Dev",
    authorAvatar: "https://api.dicebear.com/7.x/shapes/svg?seed=nova",
    content: "Just shipped a new open-source privacy library. No telemetry, no trackers, just clean code. Check it out 🔒",
    category: "tech" as const,
    mediaUrls: [],
    likes: 142,
    reposts: 38,
    replies: 19,
    liked: false,
    reposted: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isModerated: false,
    tags: ["privacy", "opensource", "tech"],
  },
  {
    id: "post-2",
    authorUsername: "aria.pixels",
    authorDisplayName: "Aria Pixels",
    authorAvatar: "https://api.dicebear.com/7.x/shapes/svg?seed=aria",
    content: "Digital painting I made tonight. Sometimes the best therapy is to just create something beautiful.",
    category: "art" as const,
    mediaUrls: ["https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&q=80"],
    likes: 289,
    reposts: 54,
    replies: 31,
    liked: false,
    reposted: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isModerated: false,
    tags: ["art", "digitalart", "creative"],
  },
  {
    id: "post-3",
    authorUsername: "sol_writes",
    authorDisplayName: "Sol Writes",
    authorAvatar: "https://api.dicebear.com/7.x/shapes/svg?seed=sol",
    content: "Reminder: You don't owe anyone your data. Your browsing habits, your location, your friends list — these are yours. Don't give them away for free.",
    category: "public" as const,
    mediaUrls: [],
    likes: 501,
    reposts: 202,
    replies: 67,
    liked: false,
    reposted: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    isModerated: false,
    tags: ["privacy", "datarights"],
  },
  {
    id: "post-4",
    authorUsername: "echo_beats",
    authorDisplayName: "Echo Beats",
    authorAvatar: "https://api.dicebear.com/7.x/shapes/svg?seed=echo",
    content: "New track dropping this Friday. Four months of production, finally feels right. This one's for the night owls 🎵",
    category: "music" as const,
    mediaUrls: [],
    likes: 175,
    reposts: 44,
    replies: 22,
    liked: false,
    reposted: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isModerated: false,
    tags: ["music", "producer", "newrelease"],
  },
  {
    id: "post-5",
    authorUsername: "lens_wanderer",
    authorDisplayName: "Lens Wanderer",
    authorAvatar: "https://api.dicebear.com/7.x/shapes/svg?seed=lens",
    content: "Golden hour at the old harbor. Shot on film, no filters, no edits — just the world being gorgeous.",
    category: "photography" as const,
    mediaUrls: ["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80"],
    likes: 388,
    reposts: 91,
    replies: 43,
    liked: false,
    reposted: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
    isModerated: false,
    tags: ["photography", "film", "goldenhour"],
  },
  {
    id: "post-6",
    authorUsername: "qubit_quinn",
    authorDisplayName: "Qubit Quinn",
    authorAvatar: "https://api.dicebear.com/7.x/shapes/svg?seed=quinn",
    content: "New paper out on quantum error correction using topological codes. We might be closer to fault-tolerant QC than people think.",
    category: "science" as const,
    mediaUrls: [],
    likes: 220,
    reposts: 88,
    replies: 55,
    liked: false,
    reposted: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    isModerated: false,
    tags: ["quantum", "science", "research"],
  },
];
