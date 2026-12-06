import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl" data-testid="page-title">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function DemoBadge({ label = "Demo data", className }: { label?: string; className?: string }) {
  return (
    <span
      data-testid="demo-badge"
      className={cn("inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800", className)}
    >
      <Sparkles className="size-3" /> {label}
    </span>
  );
}

export function DemoNotice({ children, testId = "demo-notice" }: { children: ReactNode; testId?: string }) {
  return (
    <div data-testid={testId} className="mb-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-blue-600" />
      <p>{children}</p>
    </div>
  );
}

export function EmptyState({ icon, title, description, actionLabel, actionTo, testId }: {
  icon: ReactNode; title: string; description: string; actionLabel?: string; actionTo?: string; testId: string;
}) {
  return (
    <div data-testid={testId} className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">{icon}</div>
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} data-testid={`${testId}-action`} className={cn(buttonVariants({ size: "sm" }), "mt-4")}>{actionLabel}</Link>
      )}
    </div>
  );
}

export function Panel({ title, subtitle, action, children, className, testId }: {
  title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string; testId?: string;
}) {
  return (
    <section data-testid={testId} className={cn("rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const TONES = {
  blue: "bg-blue-50 text-blue-700",
  purple: "bg-violet-50 text-violet-700",
  teal: "bg-teal-50 text-teal-700",
  amber: "bg-amber-50 text-amber-700",
} as const;

export function StatCard({ icon, label, value, hint, tone = "blue", testId }: {
  icon: ReactNode; label: string; value: ReactNode; hint?: ReactNode; tone?: keyof typeof TONES; testId: string;
}) {
  return (
    <div data-testid={testId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <span className={cn("flex size-8 items-center justify-center rounded-lg", TONES[tone])}>{icon}</span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900" data-testid={`${testId}-value`}>{value}</p>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

export function ProgressBar({ value, className, barClassName, testId }: { value: number; className?: string; barClassName?: string; testId?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div data-testid={testId} className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-100", className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full bg-blue-600 transition-[width] duration-300", barClassName)} style={{ width: `${v}%` }} />
    </div>
  );
}

export function ProgressRing({ value, size = 132, stroke = 12, label, testId }: { value: number; size?: number; stroke?: number; label?: string; testId?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} data-testid={testId}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E2E8F0" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="url(#pp-ring)" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (v / 100) * c} style={{ transition: "stroke-dashoffset 400ms ease-out" }} />
        <defs>
          <linearGradient id="pp-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-bold text-slate-900" data-testid={testId ? `${testId}-value` : undefined}>{v}%</p>
        {label && <p className="text-[11px] font-medium text-slate-500">{label}</p>}
      </div>
    </div>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-violet-600 to-teal-500 text-white shadow-sm", className)}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 19V5h7a4 4 0 0 1 0 8H5" />
        <path d="m13 17 2 2 4-4" />
      </svg>
    </span>
  );
}

export function ErrorNotice({ message, onRetry, testId = "error-notice" }: { message: string; onRetry?: () => void; testId?: string }) {
  return (
    <div data-testid={testId} role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1">{message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="font-semibold underline-offset-2 hover:underline" data-testid={`${testId}-retry`}>Retry</button>}
    </div>
  );
}

export function LoadingBlock({ className, testId = "loading-block" }: { className?: string; testId?: string }) {
  return <div data-testid={testId} className={cn("animate-pulse rounded-2xl border border-slate-200 bg-white", className ?? "h-40")} />;
}
