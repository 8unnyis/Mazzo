import { useState, useRef } from "react";
import { Image, X, AlertTriangle, ChevronDown } from "lucide-react";
import type { WisechCategory } from "@/types";
import { WISECH_CATEGORY_COLORS } from "@/constants";
import { readUserProfile } from "@/lib/localStorage";
import { validateAndModerate } from "@/lib/moderation";
import { toast } from "sonner";

const CATEGORIES: { value: WisechCategory; label: string }[] = [
  { value: "public", label: "Public" },
  { value: "tech", label: "Tech" },
  { value: "art", label: "Art" },
  { value: "music", label: "Music" },
  { value: "news", label: "News" },
  { value: "gaming", label: "Gaming" },
  { value: "science", label: "Science" },
  { value: "photography", label: "Photography" },
  { value: "writing", label: "Writing" },
];

const MAX_CHARS = 2000;

interface PostComposerProps {
  onPost: (content: string, category: WisechCategory, mediaUrls: string[]) => { success: boolean; error?: string; flagged?: boolean };
}

export default function PostComposer({ onPost }: PostComposerProps) {
  const profile = readUserProfile();
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<WisechCategory>("public");
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [showCatMenu, setShowCatMenu] = useState(false);
  const [liveCheck, setLiveCheck] = useState<{ allowed: boolean; flagged: boolean; reason?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const charsLeft = MAX_CHARS - content.length;
  const catColor = WISECH_CATEGORY_COLORS[category];

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    if (val.length > 10) {
      setLiveCheck(validateAndModerate(val));
    } else {
      setLiveCheck(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are supported.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be under 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setMediaUrls((prev) => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 300));
    const result = onPost(content.trim(), category, mediaUrls);
    if (result.success) {
      if (result.flagged) {
        toast.warning("Post published with a content warning flag.", { icon: "⚠️" });
      } else {
        toast.success("Post published.");
      }
      setContent("");
      setMediaUrls([]);
      setLiveCheck(null);
    } else {
      toast.error(result.error || "Failed to publish post.");
    }
    setSubmitting(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="bg-[#111827]/80 border border-white/[0.07] rounded-2xl p-5">
      <div className="flex gap-3">
        <img
          src={profile.avatar || `https://api.dicebear.com/7.x/shapes/svg?seed=${profile.username || "anon"}`}
          alt={profile.displayName}
          className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0 mt-1"
        />
        <form onSubmit={handleSubmit} className="flex-1">
          <textarea
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder="What's on your mind? Your post goes to Mazo cloud — your profile stays local."
            rows={3}
            maxLength={MAX_CHARS}
            className="w-full bg-transparent text-slate-200 placeholder-slate-600 text-sm leading-relaxed resize-none focus:outline-none"
          />

          {/* Live moderation feedback */}
          {liveCheck && !liveCheck.allowed && (
            <div className="flex items-center gap-2 mt-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg">
              <AlertTriangle size={13} className="text-red-400 flex-shrink-0" />
              <span className="text-red-400 text-xs">{liveCheck.reason}</span>
            </div>
          )}
          {liveCheck?.flagged && (
            <div className="flex items-center gap-2 mt-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <AlertTriangle size={13} className="text-amber-400 flex-shrink-0" />
              <span className="text-amber-400 text-xs">Flagged for review — post will still publish with a warning.</span>
            </div>
          )}

          {/* Image previews */}
          {mediaUrls.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {mediaUrls.map((url, i) => (
                <div key={i} className="relative group">
                  <img src={url} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => setMediaUrls((prev) => prev.filter((_, j) => j !== i))}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove image"
                  >
                    <X size={10} className="text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.05]">
            <div className="flex items-center gap-2">
              {/* Image upload */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-slate-500 hover:text-[#06b6d4] hover:bg-[#06b6d4]/10 rounded-lg transition-all"
                aria-label="Attach image"
              >
                <Image size={16} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />

              {/* Category picker */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCatMenu((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border"
                  style={{
                    backgroundColor: `${catColor}15`,
                    borderColor: `${catColor}40`,
                    color: catColor,
                  }}
                >
                  <span className="capitalize">{category}</span>
                  <ChevronDown size={12} />
                </button>
                {showCatMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowCatMenu(false)} />
                    <div className="absolute left-0 top-full mt-1 w-36 bg-[#1a2235] border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden max-h-52 overflow-y-auto">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => { setCategory(cat.value); setShowCatMenu(false); }}
                          className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-white/[0.05] transition-colors ${
                            category === cat.value ? "text-[#06b6d4]" : "text-slate-300"
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className={`text-xs ${charsLeft < 100 ? (charsLeft < 20 ? "text-red-400" : "text-amber-400") : "text-slate-600"}`}>
                {charsLeft}
              </span>
              <button
                type="submit"
                disabled={!content.trim() || submitting || (liveCheck !== null && !liveCheck.allowed)}
                className="px-4 py-2 bg-[#06b6d4] hover:bg-[#0891b2] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-all active:scale-95"
              >
                {submitting ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
