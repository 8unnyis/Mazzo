/**
 * moderation.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Mazo Moderation Bot
 *
 * Scans post content before submission and during feed rendering.
 * Three outcome levels:
 *   ALLOWED  — content is clean, publish normally
 *   FLAGGED  — content has suspicious words, show warning but allow
 *   BLOCKED  — content has banned words/patterns, prevent posting
 *
 * The bot runs entirely client-side in V1. In production, a server-side
 * moderator would also validate before persisting.
 */

import type { ModerationResult } from "@/types";
import { BANNED_WORDS, FLAGGED_WORDS } from "@/constants";

// ─── Banned Word List Structure ───────────────────────────────────────────────
// Each entry can be a plain string (exact match after normalization) or a
// RegExp for pattern-based matching (e.g., l33t-speak variants).

interface BannedPattern {
  pattern: string | RegExp;
  reason: string;
  severity: "block" | "flag";
}

const MODERATION_RULES: BannedPattern[] = [
  // Hard blocks
  ...BANNED_WORDS.map((w) => ({
    pattern: w.toLowerCase(),
    reason: `Contains prohibited content: "${w}"`,
    severity: "block" as const,
  })),
  // Soft flags
  ...FLAGGED_WORDS.map((w) => ({
    pattern: w.toLowerCase(),
    reason: `Post flagged for review: "${w}"`,
    severity: "flag" as const,
  })),
  // Pattern-based rules
  {
    pattern: /\b(https?:\/\/)?bit\.ly\/[a-z0-9]+\b/i,
    reason: "Shortened URLs are not allowed (spam prevention)",
    severity: "flag",
  },
  {
    pattern: /[^\S\r\n]{10,}/,
    reason: "Excessive whitespace detected (possible spam)",
    severity: "flag",
  },
  {
    pattern: /(.)\1{9,}/,
    reason: "Repeated character spam detected",
    severity: "block",
  },
];

// ─── Text Normalizer ──────────────────────────────────────────────────────────
// Strips common obfuscation tricks before scanning.

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/[3]/g, "e")
    .replace(/[1!|]/g, "i")
    .replace(/[0]/g, "o")
    .replace(/[5$]/g, "s")
    .replace(/[7]/g, "t")
    .replace(/\s+/g, " ")
    .trim();
}

// ─── Main Moderation Function ─────────────────────────────────────────────────

/**
 * moderateContent
 * Scans post text and returns a ModerationResult.
 *
 * @param content - Raw post text from user
 * @returns ModerationResult
 */
export function moderateContent(content: string): ModerationResult {
  if (!content || content.trim().length === 0) {
    return {
      allowed: false,
      flagged: false,
      reason: "Post content cannot be empty.",
    };
  }

  if (content.trim().length > 2000) {
    return {
      allowed: false,
      flagged: false,
      reason: "Post exceeds 2000 character limit.",
    };
  }

  const normalized = normalizeText(content);
  const triggeredWords: string[] = [];
  let worstSeverity: "block" | "flag" | null = null;
  let worstReason = "";

  for (const rule of MODERATION_RULES) {
    let matched = false;

    if (typeof rule.pattern === "string") {
      matched = normalized.includes(rule.pattern);
      if (matched) triggeredWords.push(rule.pattern);
    } else {
      matched = rule.pattern.test(normalized);
      if (matched) triggeredWords.push(rule.pattern.source);
    }

    if (matched) {
      if (rule.severity === "block") {
        worstSeverity = "block";
        worstReason = rule.reason;
        break; // No need to check further for hard blocks
      } else if (rule.severity === "flag" && worstSeverity !== "block") {
        worstSeverity = "flag";
        worstReason = rule.reason;
      }
    }
  }

  if (worstSeverity === "block") {
    console.warn("[Mazo Moderation] BLOCKED:", worstReason, "| Triggers:", triggeredWords);
    return {
      allowed: false,
      flagged: false,
      reason: worstReason,
      triggeredWords,
    };
  }

  if (worstSeverity === "flag") {
    console.warn("[Mazo Moderation] FLAGGED:", worstReason, "| Triggers:", triggeredWords);
    return {
      allowed: true,
      flagged: true,
      reason: worstReason,
      triggeredWords,
    };
  }

  return {
    allowed: true,
    flagged: false,
  };
}

// ─── Muted Word Filter ────────────────────────────────────────────────────────

/**
 * containsMutedWord
 * Checks if post content contains any of the user's personal muted words
 * (from suee.json). This hides the post from the feed without moderation.
 */
export function containsMutedWord(content: string, mutedWords: string[]): boolean {
  if (!mutedWords.length) return false;
  const normalized = normalizeText(content);
  return mutedWords.some((word) => normalized.includes(word.toLowerCase()));
}

// ─── Spam Heuristics ─────────────────────────────────────────────────────────

/**
 * detectSpam
 * Simple heuristic checks beyond keyword matching.
 */
export function detectSpam(content: string): boolean {
  const lines = content.split("\n");
  const urlMatches = (content.match(/https?:\/\//g) || []).length;
  if (urlMatches > 5) return true; // Too many links
  if (lines.length > 1 && lines.every((l) => l === lines[0])) return true; // Repeated lines
  return false;
}

// ─── Content Validator ────────────────────────────────────────────────────────

/**
 * validateAndModerate
 * Full pipeline: normalize → validate length → run moderation rules → check spam
 */
export function validateAndModerate(content: string): ModerationResult {
  const spamDetected = detectSpam(content);
  if (spamDetected) {
    return {
      allowed: false,
      flagged: false,
      reason: "Post was detected as spam.",
    };
  }
  return moderateContent(content);
}
