import { useState } from "react";
import { Shield, X, ExternalLink } from "lucide-react";
import { writeUserProfile } from "@/lib/localStorage";
import { PSIPHON_URL } from "@/constants";

interface VpnBannerProps {
  onDismiss: () => void;
}

export default function VpnBanner({ onDismiss }: VpnBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  const handleDismiss = () => {
    setDismissed(true);
    writeUserProfile({ showVpnBanner: false });
    onDismiss();
  };

  if (dismissed) return null;

  return (
    <div className="flex items-center gap-3 bg-[#0f2820] border border-emerald-500/20 rounded-2xl px-5 py-4">
      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
        <Shield size={16} className="text-emerald-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-200 text-sm font-medium">
          Boost your privacy with a VPN
        </p>
        <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
          Mazo recommends{" "}
          <a
            href={PSIPHON_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-0.5"
          >
            Psiphon <ExternalLink size={10} />
          </a>{" "}
          — free, open-source, and censorship resistant. Always your choice, never forced.
        </p>
      </div>
      <button
        onClick={handleDismiss}
        className="text-slate-600 hover:text-slate-400 transition-colors p-1 flex-shrink-0"
        aria-label="Dismiss VPN suggestion"
      >
        <X size={16} />
      </button>
    </div>
  );
}
