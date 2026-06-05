import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Settings, User, LogOut, Bell, Shield, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { readUserProfile } from "@/lib/localStorage";
import logoIcon from "@/assets/logo-icon.png";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const profile = readUserProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/feed", icon: Home, label: "Feed" },
    { to: "/profile", icon: User, label: "Profile" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-[72px] xl:w-[220px] bg-[#0d1424] border-r border-white/[0.06] z-40 py-6 px-3 xl:px-4">
        {/* Logo */}
        <Link to="/feed" className="flex items-center gap-3 mb-8 px-1 xl:px-2">
          <img src={logoIcon} alt="Mazo" className="w-9 h-9 rounded-xl flex-shrink-0" />
          <span className="hidden xl:block text-white font-bold text-lg tracking-tight">Mazo</span>
        </Link>

        {/* Nav Items */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-2 xl:px-3 py-3 rounded-xl transition-all duration-150 group ${
                isActive(to)
                  ? "bg-[#06b6d4]/10 text-[#06b6d4] border border-[#06b6d4]/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <Icon size={20} className="flex-shrink-0" />
              <span className="hidden xl:block text-sm font-medium">{label}</span>
            </Link>
          ))}
        </nav>

        {/* Privacy Badge */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-2 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <Shield size={14} className="text-emerald-400 flex-shrink-0" />
          <span className="text-emerald-400 text-xs font-medium">Privacy On</span>
        </div>

        {/* User + Logout */}
        <div className="flex items-center justify-between px-1 xl:px-2 pt-4 border-t border-white/[0.06]">
          <Link to="/profile" className="flex items-center gap-2 min-w-0">
            <img
              src={profile.avatar || `https://api.dicebear.com/7.x/shapes/svg?seed=${profile.username || "anon"}`}
              alt={profile.displayName}
              className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0"
            />
            <div className="hidden xl:block min-w-0">
              <p className="text-white text-xs font-medium truncate">{profile.displayName || "Anonymous"}</p>
              <p className="text-slate-500 text-xs truncate">@{profile.username || "anon"}</p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="text-slate-500 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10 flex-shrink-0"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#0d1424]/95 backdrop-blur border-b border-white/[0.06] z-40 flex items-center justify-between px-4">
        <Link to="/feed" className="flex items-center gap-2">
          <img src={logoIcon} alt="Mazo" className="w-7 h-7 rounded-lg" />
          <span className="text-white font-bold text-base">Mazo</span>
        </Link>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="text-slate-400 hover:text-white transition-colors p-1"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/60"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            className="absolute top-14 right-0 w-64 bg-[#0d1424] border-l border-white/[0.06] h-full p-4 flex flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                  isActive(to)
                    ? "bg-[#06b6d4]/10 text-[#06b6d4] border border-[#06b6d4]/20"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <Icon size={18} />
                <span className="text-sm font-medium">{label}</span>
              </Link>
            ))}
            <div className="mt-auto pt-4 border-t border-white/[0.06]">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-3 rounded-xl w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut size={18} />
                <span className="text-sm font-medium">Sign out</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
