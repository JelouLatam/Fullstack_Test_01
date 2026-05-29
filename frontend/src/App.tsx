import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useEffect, lazy, Suspense } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@store/authStore";
import { ErrorBoundary } from "@components/ErrorBoundary";
import { ProtectedRoute } from "@components/layout/ProtectedRoute";
import { getMe } from "@services/authService";
import { useSessionTimeout } from "@hooks/useSessionTimeout";
import { ROUTES, TOAST_CONFIG } from "@constants";

// Lazy load pages for better performance
const LoginPage = lazy(() => import("@pages/Login"));
const RegisterPage = lazy(() => import("@pages/Register"));
const TwoFactorAuthPage = lazy(() => import("@pages/TwoFactorAuth"));
const ResetPasswordPage = lazy(() => import("@pages/ResetPassword"));
const DashboardPage = lazy(() => import("@pages/Dashboard"));
const ProjectsPage = lazy(() => import("@pages/Projects"));
const ProjectDetailPage = lazy(() => import("@pages/ProjectDetail"));
const TasksPage = lazy(() => import("@pages/Tasks"));
const UserManagementPage = lazy(() => import("@pages/UserManagement"));
const Error404Page = lazy(() => import("@pages/Error404"));
const Error500Page = lazy(() => import("@pages/Error500"));

// Loading component
const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-gray-50">
    <div className="flex flex-col items-center gap-4">
      <div className="spinner h-12 w-12"></div>
      <p className="text-gray-600">Cargando...</p>
    </div>
  </div>
);

function App() {
  const { isAuthenticated, setUser, token, user, previousUserId } =
    useAuthStore();
  const queryClient = useQueryClient();

  // Session timeout and inactivity handling
  useSessionTimeout();

  useEffect(() => {
    const currentUserId = user?.id || null;

    if (previousUserId !== null && previousUserId !== currentUserId) {
      queryClient.clear();
    }

    if (previousUserId !== null && currentUserId === null) {
      queryClient.clear();
    }
  }, [user?.id, previousUserId, queryClient]);

  useEffect(() => {
    const checkAuth = async () => {
      if (token && !isAuthenticated) {
        try {
          const { user } = await getMe();
          setUser(user);
        } catch (error) {
          // Token inválido
        }
      }
    };

    checkAuth();
  }, [token, isAuthenticated, setUser]);

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path={ROUTES.HOME}
            element={
              isAuthenticated ? (
                <Navigate to={ROUTES.DASHBOARD} replace />
              ) : (
                <Navigate to={ROUTES.LOGIN} replace />
              )
            }
          />

          {/* Auth routes */}
          <Route
            path={ROUTES.LOGIN}
            element={
              isAuthenticated ? (
                <Navigate to={ROUTES.DASHBOARD} replace />
              ) : (
                <LoginPage />
              )
            }
          />
          <Route
            path={ROUTES.REGISTER}
            element={
              isAuthenticated ? (
                <Navigate to={ROUTES.DASHBOARD} replace />
              ) : (
                <RegisterPage />
              )
            }
          />
          <Route
            path={ROUTES.TWO_FACTOR_AUTH}
            element={
              isAuthenticated ? (
                <Navigate to={ROUTES.DASHBOARD} replace />
              ) : (
                <TwoFactorAuthPage />
              )
            }
          />
          <Route
            path={ROUTES.RESET_PASSWORD}
            element={
              isAuthenticated ? (
                <Navigate to={ROUTES.DASHBOARD} replace />
              ) : (
                <ResetPasswordPage />
              )
            }
          />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
            <Route path={ROUTES.PROJECTS} element={<ProjectsPage />} />
            <Route
              path={`${ROUTES.PROJECTS}/:id`}
              element={<ProjectDetailPage />}
            />
            <Route path={ROUTES.TASKS} element={<TasksPage />} />
            <Route
              path={ROUTES.USER_MANAGEMENT}
              element={<UserManagementPage />}
            />
          </Route>

          {/* Error pages */}
          <Route path={ROUTES.ERROR_404} element={<Error404Page />} />
          <Route path={ROUTES.ERROR_500} element={<Error500Page />} />

          {/* Catch all - redirect to 404 */}
          <Route
            path="*"
            element={<Navigate to={ROUTES.ERROR_404} replace />}
          />
        </Routes>
      </Suspense>
      <Toaster
        position={TOAST_CONFIG.POSITION}
        toastOptions={{
          duration: TOAST_CONFIG.DURATION,
          style: TOAST_CONFIG.STYLES,
          success: {
            iconTheme: TOAST_CONFIG.ICON_THEMES.SUCCESS,
          },
          error: {
            iconTheme: TOAST_CONFIG.ICON_THEMES.ERROR,
          },
        }}
      />
    </ErrorBoundary>
  );
}

export default App;
