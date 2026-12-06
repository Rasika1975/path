import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, Save } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Panel } from "@/components/proofpath/shared";
import { saveProfile, useAppState } from "@/lib/proofpath/store";
import { emptySkills, PROFICIENCY_LABEL, SKILLS, TARGET_ROLE } from "@/lib/proofpath/skills";
import { PROFICIENCY_LEVELS, type Proficiency, type SkillId } from "@/lib/proofpath/types";
import { cn } from "@/lib/utils";

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8];
const LEVEL_ACTIVE: Record<Proficiency, string> = {
  none: "border-slate-400 bg-slate-100 text-slate-900",
  beginner: "border-blue-500 bg-blue-50 text-blue-800",
  intermediate: "border-violet-500 bg-violet-50 text-violet-800",
  advanced: "border-teal-500 bg-teal-50 text-teal-800",
};

export default function Profile() {
  const { profile } = useAppState();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.name ?? "");
  const [skills, setSkills] = useState<Record<SkillId, Proficiency>>(profile?.skills ?? emptySkills());
  const [hours, setHours] = useState<number>(profile?.dailyHours ?? 2);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    setError(null);
    saveProfile({ name: name.trim(), targetRole: TARGET_ROLE, skills, dailyHours: hours });
    toast.success("Profile saved", { description: "Run the Skill Analyzer to see your gaps." });
  }

  return (
    <form onSubmit={onSubmit} data-testid="profile-form" noValidate>
      <PageHeader eyebrow="My Profile" title="Student skill profile" description="Tell us where you are today. Your answers power the skill analysis and roadmap."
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
                <Label>Target role</Label>
                <Select value={TARGET_ROLE} onValueChange={() => undefined}>
                  <SelectTrigger className="w-full" data-testid="profile-role-select"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TARGET_ROLE} data-testid="profile-role-option-frontend">{TARGET_ROLE}</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500">ProofPath v1 focuses on the Frontend Developer Intern role.</p>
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
            <p className="mt-3 text-sm text-slate-600" data-testid="profile-hours-summary">You plan to study <span className="font-semibold text-slate-900">{hours} hour{hours > 1 ? "s" : ""}</span> per day ({hours * 7} h/week).</p>
          </Panel>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" size="lg" className="h-11 flex-1" data-testid="profile-save-button"><Save className="size-4" /> Save profile</Button>
            {profile && (
              <Button type="button" size="lg" variant="outline" className="h-11" onClick={() => navigate("/skill-analyzer")} data-testid="profile-analyze-next">Analyze next</Button>
            )}
          </div>
          {profile && <p className="text-xs text-slate-500" data-testid="profile-last-saved">Last saved {new Date(profile.updatedAt).toLocaleString()}</p>}
        </div>

        <Panel title="Technical skills" subtitle="Select your proficiency in each skill" testId="profile-skills-panel">
          <div className="divide-y divide-slate-100">
            {SKILLS.map((s) => (
              <div key={s.id} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 xl:flex-row xl:items-center xl:justify-between" data-testid={`profile-skill-${s.id}`}>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">Role expects {PROFICIENCY_LABEL[s.target]}</p>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="radiogroup" aria-label={`${s.name} proficiency`}>
                  {PROFICIENCY_LEVELS.map((lvl) => {
                    const active = skills[s.id] === lvl;
                    return (
                      <button key={lvl} type="button" role="radio" aria-checked={active} data-testid={`skill-level-${s.id}-${lvl}`}
                        onClick={() => setSkills((prev) => ({ ...prev, [s.id]: lvl }))}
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
