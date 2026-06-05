import { useState } from "react";
import type { WisechCategory, WisechFilter } from "@/types";
import { WISECH_CATEGORY_COLORS } from "@/constants";

interface WisechSelectorProps {
  activeCategory: WisechCategory;
  onCategoryChange: (cat: WisechCategory) => void;
  filters: WisechFilter[];
  onToggleFilter: (filterId: string) => void;
}

const ALL_CATEGORIES: { value: WisechCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "friends", label: "Friends" },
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

export default function WisechSelector({
  activeCategory,
  onCategoryChange,
  filters,
  onToggleFilter,
}: WisechSelectorProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Wisech</span>
        <div className="h-px flex-1 bg-white/[0.05]" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {ALL_CATEGORIES.map((cat) => {
          const color = WISECH_CATEGORY_COLORS[cat.value];
          const isActive = activeCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => onCategoryChange(cat.value)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 active:scale-95"
              style={
                isActive
                  ? {
                      backgroundColor: `${color}25`,
                      color,
                      borderWidth: 1,
                      borderStyle: "solid",
                      borderColor: `${color}60`,
                      boxShadow: `0 0 8px ${color}25`,
                    }
                  : {
                      backgroundColor: "rgba(255,255,255,0.04)",
                      color: "#94a3b8",
                      borderWidth: 1,
                      borderStyle: "solid",
                      borderColor: "rgba(255,255,255,0.06)",
                    }
              }
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
