import { useState, useCallback } from "react";
import {
  readPosts,
  writePosts,
  addPost,
  updatePost,
  deletePost,
  readSueeData,
  readUserProfile,
} from "@/lib/localStorage";
import { validateAndModerate, containsMutedWord } from "@/lib/moderation";
import type { Post, WisechCategory } from "@/types";
import { MOCK_POSTS } from "@/constants";

function seedPostsIfEmpty(): Post[] {
  const posts = readPosts();
  if (posts.length === 0) {
    writePosts(MOCK_POSTS);
    return MOCK_POSTS;
  }
  return posts;
}

export interface UsePostsReturn {
  posts: Post[];
  filteredPosts: Post[];
  activeCategory: WisechCategory;
  setActiveCategory: (cat: WisechCategory) => void;
  createPost: (content: string, category: WisechCategory, mediaUrls?: string[]) => { success: boolean; error?: string; flagged?: boolean };
  toggleLike: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  removePost: (postId: string) => void;
  refreshPosts: () => void;
}

export function usePosts(): UsePostsReturn {
  const [posts, setPosts] = useState<Post[]>(() => seedPostsIfEmpty());
  const [activeCategory, setActiveCategory] = useState<WisechCategory>("all");

  const refreshPosts = useCallback(() => {
    setPosts(readPosts());
  }, []);

  const filteredPosts = posts.filter((post) => {
    const suee = readSueeData();

    // Wisech category filter
    if (activeCategory !== "all" && post.category !== activeCategory) return false;

    // Blocked users
    if (suee.blockedUsers.includes(post.authorUsername)) return false;

    // Muted words
    if (containsMutedWord(post.content, suee.mutedWords)) return false;

    // Moderated posts are hidden from feed
    if (post.isModerated) return false;

    return true;
  });

  // Sort by suee preference
  const suee = readSueeData();
  const sorted = [...filteredPosts].sort((a, b) => {
    if (suee.feedSortOrder === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (suee.feedSortOrder === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (suee.feedSortOrder === "popular") return (b.likes + b.reposts) - (a.likes + a.reposts);
    return 0;
  });

  const createPost = useCallback(
    (content: string, category: WisechCategory, mediaUrls: string[] = []): { success: boolean; error?: string; flagged?: boolean } => {
      const modResult = validateAndModerate(content);

      if (!modResult.allowed) {
        return { success: false, error: modResult.reason };
      }

      const profile = readUserProfile();
      const newPost: Post = {
        id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        authorUsername: profile.username || "anonymous",
        authorDisplayName: profile.displayName || "Anonymous",
        authorAvatar: profile.avatar || `https://api.dicebear.com/7.x/shapes/svg?seed=${profile.username}`,
        content: content.trim(),
        category,
        mediaUrls,
        likes: 0,
        reposts: 0,
        replies: 0,
        liked: false,
        reposted: false,
        createdAt: new Date().toISOString(),
        isModerated: false,
        tags: extractTags(content),
      };

      addPost(newPost);
      setPosts(readPosts());
      console.log("[Mazo Posts] New post created:", newPost.id);

      return { success: true, flagged: modResult.flagged };
    },
    []
  );

  const toggleLike = useCallback((postId: string) => {
    const posts = readPosts();
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const liked = !post.liked;
    updatePost(postId, { liked, likes: liked ? post.likes + 1 : post.likes - 1 });
    setPosts(readPosts());
  }, []);

  const toggleRepost = useCallback((postId: string) => {
    const posts = readPosts();
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const reposted = !post.reposted;
    updatePost(postId, { reposted, reposts: reposted ? post.reposts + 1 : post.reposts - 1 });
    setPosts(readPosts());
  }, []);

  const removePost = useCallback((postId: string) => {
    deletePost(postId);
    setPosts(readPosts());
  }, []);

  return {
    posts,
    filteredPosts: sorted,
    activeCategory,
    setActiveCategory,
    createPost,
    toggleLike,
    toggleRepost,
    removePost,
    refreshPosts,
  };
}

function extractTags(content: string): string[] {
  const matches = content.match(/#([a-zA-Z0-9_]+)/g) || [];
  return matches.map((tag) => tag.slice(1).toLowerCase());
}
