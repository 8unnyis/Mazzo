import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { isLoggedIn, readUserProfile, readSueeData, writeSueeData } from "@/lib/localStorage";
import Navbar from "@/components/layout/Navbar";
import PostCard from "@/components/features/PostCard";
import PostComposer from "@/components/features/PostComposer";
import WisechSelector from "@/components/features/WisechSelector";
import VpnBanner from "@/components/features/VpnBanner";
import { usePosts } from "@/hooks/usePosts";
import { Loader2, Radio } from "lucide-react";

export default function Feed() {
  const navigate = useNavigate();
  const profile = readUserProfile();
  const suee = readSueeData();

  useEffect(() => {
    if (!isLoggedIn()) navigate("/login");
  }, [navigate]);

  const {
    filteredPosts,
    activeCategory,
    setActiveCategory,
    createPost,
    toggleLike,
    toggleRepost,
    removePost,
  } = usePosts();

  const handleToggleFilter = (filterId: string) => {
    const updated = suee.wisechFilters.map((f) =>
      f.id === filterId ? { ...f, active: !f.active } : f
    );
    writeSueeData({ wisechFilters: updated });
  };

  return (
    <div className="min-h-screen bg-[#080d1a] text-white">
      <Navbar />

      <main className="lg:ml-[72px] xl:ml-[220px] pt-16 lg:pt-0">
        <div className="max-w-2xl mx-auto px-4 py-6 lg:py-8">
          {/* VPN Banner */}
          {profile.showVpnBanner && (
            <div className="mb-5">
              <VpnBanner onDismiss={() => {}} />
            </div>
          )}

          {/* Page header */}
          <div className="flex items-center gap-2 mb-6">
            <Radio size={16} className="text-[#06b6d4]" />
            <h1 className="text-white font-bold text-lg">Feed</h1>
            <span className="text-slate-600 text-sm">· {filteredPosts.length} posts</span>
          </div>

          {/* Wisech category filter */}
          <div className="mb-5">
            <WisechSelector
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              filters={suee.wisechFilters}
              onToggleFilter={handleToggleFilter}
            />
          </div>

          {/* Post composer */}
          <div className="mb-5">
            <PostComposer onPost={createPost} />
          </div>

          {/* Posts */}
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center mx-auto mb-4">
                <Radio size={24} className="text-slate-600" />
              </div>
              <p className="text-slate-400 font-medium">No posts in this category</p>
              <p className="text-slate-600 text-sm mt-1">Be the first to post here, or switch your Wisech filter.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onLike={toggleLike}
                  onRepost={toggleRepost}
                  onDelete={removePost}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
