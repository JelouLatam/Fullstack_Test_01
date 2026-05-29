import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@store/authStore";
import { MainLayout } from "./MainLayout";
import { SidebarProvider } from "./SidebarContext";

/**
 * Protected route component for authenticated routes
 */
export const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SidebarProvider>
      <MainLayout>
        <Outlet />
      </MainLayout>
    </SidebarProvider>
  );
};

