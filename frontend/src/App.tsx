import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthLayout } from "@/layouts/AuthLayout";

import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/auth/LoginPage";
import SignupPage from "@/pages/auth/SignupPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import OnboardingPage from "@/pages/OnboardingPage";
import NotFoundPage from "@/pages/NotFoundPage";

import DashboardPage from "@/pages/app/DashboardPage";
import CreateQrPage from "@/pages/app/CreateQrPage";
import QrCodesPage from "@/pages/app/QrCodesPage";
import DynamicQrPage from "@/pages/app/DynamicQrPage";
import AnalyticsPage from "@/pages/app/AnalyticsPage";
import CampaignsPage from "@/pages/app/CampaignsPage";
import BulkGeneratorPage from "@/pages/app/BulkGeneratorPage";
import TemplatesPage from "@/pages/app/TemplatesPage";
import BrandKitPage from "@/pages/app/BrandKitPage";
import TeamPage from "@/pages/app/TeamPage";
import AiAssistantPage from "@/pages/app/AiAssistantPage";
import ProfilePage from "@/pages/app/ProfilePage";
import SettingsPage from "@/pages/app/SettingsPage";

function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const applyTheme = useThemeStore((s) => s.applyTheme);

  useEffect(() => {
    applyTheme();
    fetchMe();
  }, []);

  return (
    <BrowserRouter>
      <TooltipProvider delayDuration={300}>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="create" element={<CreateQrPage />} />
            <Route path="qr-codes" element={<QrCodesPage />} />
            <Route path="dynamic-qr" element={<DynamicQrPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="campaigns" element={<CampaignsPage />} />
            <Route path="bulk" element={<BulkGeneratorPage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="brand-kit" element={<BrandKitPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="ai-assistant" element={<AiAssistantPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Toaster />
      </TooltipProvider>
    </BrowserRouter>
  );
}

export default App;
