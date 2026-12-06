import { Link } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { BrandMark } from "@/components/proofpath/shared";

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-[#0B192C] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-blue-600/25 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-2.5" data-testid="auth-brand-link">
          <BrandMark />
          <span className="text-[17px] font-bold tracking-tight">ProofPath</span>
        </Link>
        <div className="relative">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">From Learning Skills<br />to <span className="bg-gradient-to-r from-sky-400 via-violet-400 to-teal-300 bg-clip-text text-transparent">Proving Skills.</span></h1>
          <p className="mt-4 max-w-sm text-slate-400">Sign in to save your profile, skill assessments and personalised roadmaps.</p>
        </div>
        <p className="relative text-xs text-slate-500">Career readiness for students and fresh graduates.</p>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <Link to="/" className="mb-6 flex items-center gap-2 lg:hidden" data-testid="auth-brand-link-mobile">
          <BrandMark />
          <span className="text-[17px] font-bold tracking-tight text-slate-900">ProofPath</span>
        </Link>
        {children}
      </div>
    </div>
  );
}

export function SignInPage() {
  return <AuthLayout><SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp /></AuthLayout>;
}

export function SignUpPage() {
  return <AuthLayout><SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /></AuthLayout>;
}
