import { useState, useCallback } from "react";
import { readSueeData, writeSueeData, readUserProfile, writeUserProfile } from "@/lib/localStorage";
import type { SueeData, UserProfile } from "@/types";

export function useSettings() {
  const [suee, setSuee] = useState<SueeData>(() => readSueeData());
  const [profile, setProfile] = useState<UserProfile>(() => readUserProfile());

  const updateSuee = useCallback((changes: Partial<SueeData>) => {
    const updated = writeSueeData(changes);
    setSuee(updated);
  }, []);

  const updateProfile = useCallback((changes: Partial<UserProfile>) => {
    const updated = writeUserProfile(changes);
    setProfile(updated);
  }, []);

  const addMutedWord = useCallback((word: string) => {
    const current = readSueeData();
    if (!current.mutedWords.includes(word.toLowerCase())) {
      updateSuee({ mutedWords: [...current.mutedWords, word.toLowerCase()] });
    }
  }, [updateSuee]);

  const removeMutedWord = useCallback((word: string) => {
    const current = readSueeData();
    updateSuee({ mutedWords: current.mutedWords.filter((w) => w !== word) });
  }, [updateSuee]);

  const blockUser = useCallback((username: string) => {
    const current = readSueeData();
    if (!current.blockedUsers.includes(username)) {
      updateSuee({ blockedUsers: [...current.blockedUsers, username] });
    }
  }, [updateSuee]);

  const unblockUser = useCallback((username: string) => {
    const current = readSueeData();
    updateSuee({ blockedUsers: current.blockedUsers.filter((u) => u !== username) });
  }, [updateSuee]);

  const refreshSettings = useCallback(() => {
    setSuee(readSueeData());
    setProfile(readUserProfile());
  }, []);

  return {
    suee,
    profile,
    updateSuee,
    updateProfile,
    addMutedWord,
    removeMutedWord,
    blockUser,
    unblockUser,
    refreshSettings,
  };
}
