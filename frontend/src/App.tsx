import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import AppShell from "@/components/proofpath/AppShell";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { AuthSync, RequireAuth } from "@/components/auth/AuthGuards";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import SkillAnalyzer from "@/pages/SkillAnalyzer";
import Roadmap from "@/pages/Roadmap";
import Progress from "@/pages/Progress";
import { SignInPage, SignUpPage } from "@/pages/AuthPages";
import InterviewPrep from "@/pages/InterviewPrep";
import InterviewQuestion from "@/pages/InterviewQuestion";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <ClerkAuthProvider>
      <AuthSync>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/skill-analyzer" element={<SkillAnalyzer />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/interview" element={<InterviewPrep />} />
              <Route path="/interview/q/:id" element={<InterviewQuestion />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster richColors />
      </AuthSync>
    </ClerkAuthProvider>
  );
}
