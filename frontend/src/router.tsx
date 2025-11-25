import { createBrowserRouter, Navigate } from "react-router-dom";
import { AuthLayout } from "./layouts/auth-layout";
import { DashboardLayout } from "./layouts/dashboard-layout";
import { LoginPage } from "./pages/auth/login-page";
import { RegisterPage } from "./pages/auth/register-page";
import { ProjectsPage } from "./pages/projects/projects-page";
import { ProjectTasksPage } from "./pages/tasks/project-tasks-page";
import { DashboardPage } from "./pages/dashboard/dashboard-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: "/",
    element: <AuthLayout />,
    children: [
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "register",
        element: <RegisterPage />,
      },
    ],
  },
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        path: "dashboard",
        element: <DashboardPage />,
      },
      {
        path: "projects",
        element: <ProjectsPage />,
      },
      {
        path: 'projects/:projectId/tasks',
        element: <ProjectTasksPage />,
      },
    ],
  },
]);
