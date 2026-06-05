import { useState } from "react";
import { Heart, Repeat2, MessageCircle, MoreHorizontal, Trash2, Flag } from "lucide-react";
import type { Post, WisechCategory } from "@/types";
import { WISECH_CATEGORY_COLORS } from "@/constants";
import { readUserProfile } from "@/lib/localStorage";
import { formatDistanceToNow } from "@/lib/utils";

interface PostCardProps {
  post: Post;
  onLike: (id: string) => void;
  onRepost: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function PostCard({ post, onLike, onRepost, onDelete }: PostCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgExpanded, setImgExpanded] = useState(false);
  const profile = readUserProfile();
  const isOwner = profile.username === post.authorUsername;
  const catColor = WISECH_CATEGORY_COLORS[post.category] || "#06b6d4";

  const renderContent = (text: string) => {
    return text.split(/(\s+)/).map((word, i) => {
      if (word.startsWith("#")) {
        return (
          <span key={i} className="text-[#06b6d4] hover:underline cursor-pointer">
            {word}
          </span>
        );
      }
      if (word.startsWith("@")) {
        return (
          <span key={i} className="text-[#a78bfa] hover:underline cursor-pointer">
            {word}
          </span>
        );
      }
      if (word.startsWith("http")) {
        return (
          <a
            key={i}
            href={word}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#06b6d4] hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {word}
          </a>
        );
      }
      return word;
    });
  };

  return (
    <article className="bg-[#111827]/80 border border-white/[0.07] rounded-2xl p-5 hover:border-white/[0.12] transition-all duration-200 hover:bg-[#111827]">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <img
            src={post.authorAvatar}
            alt={post.authorDisplayName}
            className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/shapes/svg?seed=${post.authorUsername}`;
            }}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold text-sm">{post.authorDisplayName}</span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${catColor}20`, color: catColor }}
              >
                {post.category}
              </span>
            </div>
            <span className="text-slate-500 text-xs">
              @{post.authorUsername} · {formatDistanceToNow(post.createdAt)}
            </span>
          </div>
        </div>

        {/* More menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="text-slate-500 hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-white/[0.05]"
            aria-label="Post options"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-40 bg-[#1a2235] border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden">
                {isOwner && onDelete && (
                  <button
                    onClick={() => { onDelete(post.id); setMenuOpen(false); }}
                    className="flex items-center gap-2 w-full px-3 py-2.5 text-red-400 hover:bg-red-500/10 text-sm transition-colors"
                  >
                    <Trash2 size={14} />
                    Delete post
                  </button>
                )}
                <button
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 w-full px-3 py-2.5 text-slate-400 hover:bg-white/[0.05] text-sm transition-colors"
                >
                  <Flag size={14} />
                  Report
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <p className="text-slate-200 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
        {renderContent(post.content)}
      </p>

      {/* Media */}
      {post.mediaUrls.length > 0 && (
        <div className="mb-4 rounded-xl overflow-hidden">
          <img
            src={post.mediaUrls[0]}
            alt="Post media"
            className={`w-full object-cover rounded-xl cursor-pointer transition-all duration-200 ${imgExpanded ? "max-h-none" : "max-h-72"}`}
            onClick={() => setImgExpanded((v) => !v)}
            loading="lazy"
          />
        </div>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-[#06b6d4] text-xs hover:underline cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center gap-1 pt-3 border-t border-white/[0.05]">
        <button
          onClick={() => onLike(post.id)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:scale-105 active:scale-95 ${
            post.liked
              ? "text-pink-400 bg-pink-500/10 hover:bg-pink-500/15"
              : "text-slate-400 hover:text-pink-400 hover:bg-pink-500/10"
          }`}
          aria-label={post.liked ? "Unlike" : "Like"}
        >
          <Heart size={15} className={post.liked ? "fill-pink-400" : ""} />
          <span>{post.likes}</span>
        </button>

        <button
          onClick={() => onRepost(post.id)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:scale-105 active:scale-95 ${
            post.reposted
              ? "text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15"
              : "text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10"
          }`}
          aria-label={post.reposted ? "Undo repost" : "Repost"}
        >
          <Repeat2 size={15} />
          <span>{post.reposts}</span>
        </button>

        <button
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-[#06b6d4] hover:bg-[#06b6d4]/10 transition-all"
          aria-label="Reply"
        >
          <MessageCircle size={15} />
          <span>{post.replies}</span>
        </button>
      </div>
    </article>
  );
}
