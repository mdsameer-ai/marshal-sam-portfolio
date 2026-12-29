import { Lock } from 'lucide-react';
import { LogoMark } from './LogoMark';

interface FooterProps {
  versionBadge: string;
  onOpenOwner: () => void;
}

export function Footer({ versionBadge, onOpenOwner }: FooterProps) {
  return (
    <footer className="relative border-t border-white/[0.08] py-9">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 sm:flex-row sm:px-8">
        <div className="flex items-center gap-3">
          <LogoMark size={24} />
          <p className="text-xs text-[#94A3B8]">
            © 2027 MARSHAL SAM™. Crafted by Mohammad Sameer.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#64748B] uppercase">
            {versionBadge} • marshal-sam.cloud.run
          </span>
          <button
            type="button"
            id="owner-lock-trigger"
            onClick={onOpenOwner}
            aria-label="Owner Control Panel"
            title="Owner Control Panel (Ctrl + Shift + A)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 py-1.5 font-mono text-[10px] text-[#64748B] transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942]"
          >
            <Lock className="h-3 w-3" />
            <span>Owner</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
