import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/react";
import { toast } from "sonner";
import { ArrowRight, Loader2, Save } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorNotice, LoadingBlock, PageHeader, Panel } from "@/components/proofpath/shared";
import { errorMessage, useProfile, useRoles, useSaveProfile } from "@/lib/proofpath/queries";
import { PROFICIENCY_LABEL } from "@/lib/proofpath/skills";
import { PROFICIENCY_LEVELS, type Profile as ProfileT, type Proficiency, type Role } from "@/lib/proofpath/types";
import { cn } from "@/lib/utils";

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8];
const LEVEL_ACTIVE: Record<Proficiency, string> = {
  none: "border-slate-400 bg-slate-100 text-slate-900",
  beginner: "border-blue-500 bg-blue-50 text-blue-800",
  intermediate: "border-violet-500 bg-violet-50 text-violet-800",
  advanced: "border-teal-500 bg-teal-50 text-teal-800",
};

function skillsFor(role: Role, prev: Record<string, Proficiency>): Record<string, Proficiency> {
  return Object.fromEntries(role.skills.map((s) => [s.id, prev[s.id] ?? "none"]));
}

function ProfileForm({ roles, profile, defaultName }: { roles: Role[]; profile: ProfileT | null; defaultName: string }) {
  const navigate = useNavigate();
  const save = useSaveProfile();
  const [name, setName] = useState(profile?.name ?? defaultName);
  const [roleId, setRoleId] = useState(profile?.target_role ?? roles[0].id);
  const [allSkills, setAllSkills] = useState<Record<string, Proficiency>>(profile?.skills ?? {});
  const [hours, setHours] = useState<number>(profile?.daily_hours ?? 2);
  const [error, setError] = useState<string | null>(null);
  const role = roles.find((r) => r.id === roleId) ?? roles[0];
  const skills = skillsFor(role, allSkills);
  const roleChanged = !!profile && profile.target_role !== roleId;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    setError(null);
    save.mutate(
      { name: name.trim(), target_role: role.id, skills, daily_hours: hours },
      {
        onSuccess: () => toast.success("Profile saved", { description: "Run the Skill Analyzer to assess your skills for this role." }),
        onError: (err) => toast.error("Could not save profile", { description: errorMessage(err) }),
      },
    );
  }

  return (
    <form onSubmit={onSubmit} data-testid="profile-form" noValidate>
      <PageHeader eyebrow="My Profile" title="Student skill profile" description="Tell us where you are today. Your answers power the skill assessment and roadmap."
        action={profile ? (
          <Link to="/skill-analyzer" className={buttonVariants({ variant: "outline" })} data-testid="profile-go-analyzer">
            Go to Skill Analyzer <ArrowRight className="size-4" />
          </Link>
        ) : undefined} />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6">
          <Panel title="Basic details" testId="profile-basic-panel">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="student-name">Student name</Label>
                <Input id="student-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Sharma" data-testid="profile-name-input" aria-invalid={!!error} />
                {error && <p className="text-xs text-red-600" data-testid="profile-name-error">{error}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Target career role</Label>
                <Select value={roleId} onValueChange={(v: string) => setRoleId(v)}>
                  <SelectTrigger className="w-full" data-testid="profile-role-select">
                    <SelectValue>{(v) => roles.find((r) => r.id === v)?.name ?? ""}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={r.id} data-testid={`profile-role-option-${r.id}`}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500" data-testid="profile-role-description">{role.description}</p>
                {roleChanged && <p className="text-xs font-medium text-amber-700" data-testid="profile-role-change-note">Changing your career goal means you'll re-run your analysis and generate a new roadmap.</p>}
              </div>
            </div>
          </Panel>

          <Panel title="Daily available study hours" subtitle="How much time can you study each day?" testId="profile-hours-panel">
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Daily study hours">
              {HOURS.map((h) => (
                <button key={h} type="button" role="radio" aria-checked={hours === h} onClick={() => setHours(h)} data-testid={`profile-hours-${h}`}
                  className={cn("h-11 rounded-lg border text-sm font-semibold transition-colors duration-150",
                    hours === h ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50")}>
                  {h}h
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-600" data-testid="profile-hours-summary">You plan to study <span className="font-semibold text-slate-900">{hours} hour{hours > 1 ? "s" : ""}</span> per day ({hours * 5} h per 5-day study week).</p>
          </Panel>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" size="lg" className="h-11 flex-1" disabled={save.isPending} data-testid="profile-save-button">
              {save.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} {save.isPending ? "Saving…" : "Save profile"}
            </Button>
            {profile && (
              <Button type="button" size="lg" variant="outline" className="h-11" onClick={() => navigate("/skill-analyzer")} data-testid="profile-analyze-next">Analyze next</Button>
            )}
          </div>
          {profile && <p className="text-xs text-slate-500" data-testid="profile-last-saved">Last saved {new Date(profile.updated_at).toLocaleString()}</p>}
        </div>

        <Panel title="Technical skills" subtitle={`Select your proficiency in each ${role.name} skill`} testId="profile-skills-panel">
          <div className="divide-y divide-slate-100">
            {role.skills.map((s) => (
              <div key={s.id} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 xl:flex-row xl:items-center xl:justify-between" data-testid={`profile-skill-${s.id}`}>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">Role expects {PROFICIENCY_LABEL[s.required_level]}</p>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="radiogroup" aria-label={`${s.name} proficiency`}>
                  {PROFICIENCY_LEVELS.map((lvl) => {
                    const active = skills[s.id] === lvl;
                    return (
                      <button key={lvl} type="button" role="radio" aria-checked={active} data-testid={`skill-level-${s.id}-${lvl}`}
                        onClick={() => setAllSkills((prev) => ({ ...prev, [s.id]: lvl }))}
                        className={cn("h-9 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150",
                          active ? LEVEL_ACTIVE[lvl] : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50")}>
                        {PROFICIENCY_LABEL[lvl]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </form>
  );
}

export default function Profile() {
  const rolesQ = useRoles();
  const profileQ = useProfile();
  const { user } = useUser();
  const err = rolesQ.error ?? profileQ.error;

  if (err) {
    return (
      <div>
        <PageHeader eyebrow="My Profile" title="Student skill profile" description="Tell us where you are today. Your answers power the skill assessment and roadmap." />
        <ErrorNotice message={errorMessage(err)} onRetry={() => { void rolesQ.refetch(); void profileQ.refetch(); }} testId="profile-error" />
      </div>
    );
  }
  if (!rolesQ.data || profileQ.isLoading) {
    return (
      <div>
        <PageHeader eyebrow="My Profile" title="Student skill profile" description="Tell us where you are today. Your answers power the skill assessment and roadmap." />
        <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]"><LoadingBlock className="h-72" /><LoadingBlock className="h-96" /></div>
      </div>
    );
  }
  const profile = profileQ.data ?? null;
  return <ProfileForm key={profile?.updated_at ?? "new"} roles={rolesQ.data} profile={profile} defaultName={user?.fullName ?? ""} />;
}
