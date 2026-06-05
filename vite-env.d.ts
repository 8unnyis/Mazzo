/**
 * localStorage.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Mazo's local-first data layer.
 *
 * In a true local-first system, user.json / suee.json / account.json would be
 * real files on disk. Because this is a web app, we map each JSON file to a
 * namespaced localStorage key, preserving the same schema and access pattern.
 *
 *   user.json   →  localStorage["mazo:user"]
 *   suee.json   →  localStorage["mazo:suee"]
 *   account.json→  localStorage["mazo:account"]
 *   posts       →  localStorage["mazo:posts"]
 */

import type { UserProfile, AccountData, SueeData, Post } from "@/types";
import { DEFAULT_USER_PROFILE, DEFAULT_SUEE_DATA } from "@/constants";

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  USER: "mazo:user",
  SUEE: "mazo:suee",
  ACCOUNT: "mazo:account",
  POSTS: "mazo:posts",
  SESSION: "mazo:session",
  NOTIFICATIONS: "mazo:notifications",
} as const;

// ─── Generic Helpers ──────────────────────────────────────────────────────────

function readKey<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.error(`[Mazo Storage] Failed to read key "${key}":`, e);
    return null;
  }
}

function writeKey<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`[Mazo Storage] Failed to write key "${key}":`, e);
  }
}

function deleteKey(key: string): void {
  localStorage.removeItem(key);
}

// ─── user.json ────────────────────────────────────────────────────────────────
// Schema:
// {
//   displayName: string       — chosen display name
//   username: string          — unique handle
//   avatar: string            — base64 or URL
//   bio: string               — short bio (max 160 chars)
//   theme: "dark" | "light"   — UI theme preference
//   accentColor: string       — hex color for accents
//   language: string          — ISO 639-1 code
//   showVpnBanner: boolean    — whether to show Psiphon VPN suggestion
//   createdAt: string         — ISO timestamp
// }

export function readUserProfile(): UserProfile {
  const stored = readKey<UserProfile>(KEYS.USER);
  if (!stored) return { ...DEFAULT_USER_PROFILE };
  return { ...DEFAULT_USER_PROFILE, ...stored };
}

export function writeUserProfile(profile: Partial<UserProfile>): UserProfile {
  const current = readUserProfile();
  const updated = { ...current, ...profile };
  writeKey(KEYS.USER, updated);
  console.log("[Mazo] user.json updated:", updated);
  return updated;
}

// ─── suee.json ────────────────────────────────────────────────────────────────
// Schema:
// {
//   wisechFilters: WisechFilter[]   — which feed categories are active
//   mutedWords: string[]            — words that hide posts from feed
//   blockedUsers: string[]          — usernames whose posts are hidden
//   feedSortOrder: string           — newest | popular | oldest
//   contentWarningEnabled: boolean  — blur sensitive content
//   nsfwBlocked: boolean            — block NSFW content entirely
// }

export function readSueeData(): SueeData {
  const stored = readKey<SueeData>(KEYS.SUEE);
  if (!stored) return { ...DEFAULT_SUEE_DATA };
  return { ...DEFAULT_SUEE_DATA, ...stored };
}

export function writeSueeData(data: Partial<SueeData>): SueeData {
  const current = readSueeData();
  const updated = { ...current, ...data };
  writeKey(KEYS.SUEE, updated);
  console.log("[Mazo] suee.json updated:", updated);
  return updated;
}

// ─── account.json ─────────────────────────────────────────────────────────────
// Schema:
// {
//   username: string        — unique handle (primary key equivalent)
//   passwordHash: string    — mock hash (in production: bcrypt)
//   sessionToken: string    — random token for session auth
//   createdAt: string       — ISO timestamp
//   lastLogin: string       — ISO timestamp
// }

export function readAccountData(): AccountData | null {
  return readKey<AccountData>(KEYS.ACCOUNT);
}

export function writeAccountData(data: AccountData): void {
  writeKey(KEYS.ACCOUNT, data);
  console.log("[Mazo] account.json updated for user:", data.username);
}

export function clearAccountData(): void {
  deleteKey(KEYS.ACCOUNT);
  deleteKey(KEYS.SESSION);
  console.log("[Mazo] account.json cleared (logout)");
}

// ─── Session ──────────────────────────────────────────────────────────────────

export function getSession(): string | null {
  return localStorage.getItem(KEYS.SESSION);
}

export function setSession(token: string): void {
  localStorage.setItem(KEYS.SESSION, token);
}

export function clearSession(): void {
  localStorage.removeItem(KEYS.SESSION);
}

export function isLoggedIn(): boolean {
  const session = getSession();
  const account = readAccountData();
  if (!session || !account) return false;
  return session === account.sessionToken;
}

// ─── Posts (mock cloud storage) ───────────────────────────────────────────────

export function readPosts(): Post[] {
  const stored = readKey<Post[]>(KEYS.POSTS);
  return stored || [];
}

export function writePosts(posts: Post[]): void {
  writeKey(KEYS.POSTS, posts);
}

export function addPost(post: Post): void {
  const posts = readPosts();
  const updated = [post, ...posts];
  writePosts(updated);
  console.log("[Mazo] New post stored:", post.id);
}

export function updatePost(postId: string, changes: Partial<Post>): void {
  const posts = readPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx !== -1) {
    posts[idx] = { ...posts[idx], ...changes };
    writePosts(posts);
  }
}

export function deletePost(postId: string): void {
  const posts = readPosts();
  writePosts(posts.filter((p) => p.id !== postId));
}

// ─── Mock Auth Utilities ──────────────────────────────────────────────────────

export function mockHashPassword(password: string): string {
  // NOT secure — mock only. Real implementation uses bcrypt server-side.
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = ((hash << 5) - hash) + password.charCodeAt(i);
    hash |= 0;
  }
  return `mock_${Math.abs(hash).toString(16)}`;
}

export function generateSessionToken(): string {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}
