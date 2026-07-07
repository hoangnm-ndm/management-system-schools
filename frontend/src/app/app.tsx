import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/auth-context';
import { LoginPage } from '@/features/auth/login-page';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { ProtectedRoute, SuperAdminRoute, SchoolRoute } from '@/app/protected-route';
import { DashboardPage } from '@/features/dashboard/dashboard-page';
import { SchoolsPage } from '@/features/schools/schools-page';
import { CatalogPage } from '@/features/catalog/catalog-page';
import { PlaceholderPage } from '@/components/common/placeholder-page';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route
                path="/platform/schools"
                element={
                  <SuperAdminRoute>
                    <SchoolsPage />
                  </SuperAdminRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <SchoolRoute>
                    <DashboardPage />
                  </SchoolRoute>
                }
              />
              <Route
                path="/catalog"
                element={
                  <SchoolRoute>
                    <CatalogPage />
                  </SchoolRoute>
                }
              />
              <Route
                path="/students"
                element={
                  <SchoolRoute>
                    <PlaceholderPage title="Học sinh" description="Quản lý hồ sơ và biến động học sinh" />
                  </SchoolRoute>
                }
              />
              <Route
                path="/teachers"
                element={
                  <SchoolRoute>
                    <PlaceholderPage title="Giáo viên" description="Quản lý hồ sơ và phân công giảng dạy" />
                  </SchoolRoute>
                }
              />
              <Route
                path="/academic"
                element={
                  <SchoolRoute>
                    <PlaceholderPage title="Học tập" description="Điểm, điểm danh, hạnh kiểm, học lực" />
                  </SchoolRoute>
                }
              />
              <Route
                path="/timetable"
                element={
                  <SchoolRoute>
                    <PlaceholderPage title="Thời khóa biểu" description="Quản lý lịch dạy và học" />
                  </SchoolRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <SchoolRoute>
                    <PlaceholderPage title="Báo cáo" description="Bảng điểm, thống kê, export" />
                  </SchoolRoute>
                }
              />
              <Route
                path="/import"
                element={
                  <SchoolRoute>
                    <PlaceholderPage title="Import dữ liệu" description="Import Excel học sinh, giáo viên, điểm" />
                  </SchoolRoute>
                }
              />
            </Route>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
