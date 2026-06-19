import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/store/AuthContext';
import { AdminLayout, UserLayout, RequireAuth, RequireAdmin } from '@/components/layout';

import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from '@/pages/auth';
import { AdminDashboard } from '@/pages/admin/Dashboard';
import { AdminUsers } from '@/pages/admin/Users';
import { AdminCalendar } from '@/pages/admin/Calendar';
import { AdminSettings, AdminMessages } from '@/pages/admin/SettingsMessages';
import { UserDashboard, UserAppointments, UserProfile, UserContact } from '@/pages/user';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 30,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Públicas */}
            <Route path="/login"           element={<LoginPage />} />
            <Route path="/register"        element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password"  element={<ResetPasswordPage />} />

            {/* Admin */}
            <Route path="/admin" element={<RequireAdmin><AdminLayout><AdminDashboard /></AdminLayout></RequireAdmin>} />
            <Route path="/admin/users"    element={<RequireAdmin><AdminLayout><AdminUsers /></AdminLayout></RequireAdmin>} />
            <Route path="/admin/calendar" element={<RequireAdmin><AdminLayout><AdminCalendar /></AdminLayout></RequireAdmin>} />
            <Route path="/admin/messages" element={<RequireAdmin><AdminLayout><AdminMessages /></AdminLayout></RequireAdmin>} />
            <Route path="/admin/settings" element={<RequireAdmin><AdminLayout><AdminSettings /></AdminLayout></RequireAdmin>} />

            {/* Usuario */}
            <Route path="/dashboard"    element={<RequireAuth><UserLayout><UserDashboard /></UserLayout></RequireAuth>} />
            <Route path="/appointments" element={<RequireAuth><UserLayout><UserAppointments /></UserLayout></RequireAuth>} />
            <Route path="/profile"      element={<RequireAuth><UserLayout><UserProfile /></UserLayout></RequireAuth>} />
            <Route path="/contact"      element={<RequireAuth><UserLayout><UserContact /></UserLayout></RequireAuth>} />

            {/* Fallback */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
