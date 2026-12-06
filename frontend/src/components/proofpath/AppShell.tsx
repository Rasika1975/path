import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, Map, Menu, Radar, TrendingUp, UserRound, ArrowLeft } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { BrandMark } from "@/components/proofpath/shared";
import { useAppState } from "@/lib/proofpath/store";
import { TARGET_ROLE } from "@/lib/proofpath/skills";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
  { to: "/profile", label: "My Profile", icon: UserRound, id: "profile" },
  { to: "/skill-analyzer", label: "Skill Analyzer", icon: Radar, id: "skill-analyzer" },
  { to: "/roadmap", label: "Learning Roadmap", icon: Map, id: "roadmap" },
  { to: "/progress", label: "My Progress", icon: TrendingUp, id: "progress" },
];

function NavItems({ full, onNavigate, prefix }: { full: boolean; onNavigate?: () => void; prefix: string }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          title={item.label}
          data-testid={`${prefix}-nav-${item.id}`}
          className={({ isActive }) =>
            cn(
              "group relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150",
              full ? "" : "justify-center lg:justify-start",
              isActive ? "bg-[#1E3E62] text-white" : "text-slate-400 hover:bg-white/5 hover:text-white",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-sky-400" />}
              <item.icon className="size-[18px] shrink-0" />
              <span className={full ? "" : "hidden lg:inline"}>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function Brand({ full }: { full: boolean }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", full ? "" : "justify-center lg:justify-start")} data-testid="sidebar-brand-link">
      <BrandMark />
      <span className={cn("leading-tight", full ? "" : "hidden lg:block")}>
        <span className="block text-[15px] font-bold tracking-tight text-white">ProofPath</span>
        <span className="block text-[11px] text-slate-400">Career readiness</span>
      </span>
    </Link>
  );
}

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const { profile } = useAppState();
  const location = useLocation();
  const current = NAV.find((n) => location.pathname.startsWith(n.to));
  const initials = profile?.name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "ST";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col bg-[#0B192C] px-3 py-5 md:flex lg:w-60 lg:px-4" data-testid="sidebar">
        <Brand full={false} />
        <div className="mt-8 flex-1">
          <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 lg:block">Menu</p>
          <NavItems full={false} prefix="sidebar" />
        </div>
        <div className="hidden rounded-xl border border-white/10 bg-white/5 p-3 lg:block">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sky-400">Target role</p>
          <p className="mt-1 text-sm font-medium text-white">{TARGET_ROLE}</p>
          <p className="mt-2 text-[11px] text-slate-400">ProofPath v1 · Demo stage</p>
        </div>
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 border-none bg-[#0B192C] p-5 text-white" data-testid="mobile-nav-sheet">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Brand full />
          <div className="mt-8">
            <NavItems full prefix="mobile" onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="md:pl-[76px] lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Open navigation"
            data-testid="mobile-menu-button"
          >
            <Menu className="size-5" />
          </button>
          <p className="text-sm font-semibold text-slate-900" data-testid="header-section-title">{current?.label ?? "ProofPath"}</p>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 sm:inline-flex" data-testid="header-role-pill">
              {TARGET_ROLE}
            </span>
            <Link to="/" className="hidden items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 lg:inline-flex" data-testid="header-back-to-landing">
              <ArrowLeft className="size-3.5" /> Home
            </Link>
            <Link to="/profile" className="flex size-9 items-center justify-center rounded-full bg-[#0B192C] text-xs font-bold text-white ring-2 ring-white" data-testid="header-avatar" title="My Profile">
              {initials}
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
