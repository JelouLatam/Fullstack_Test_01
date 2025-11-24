import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Home from "../pages/dashboard/Home";
import ProjectList from "../pages/projects/ProjectList";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import type { JSX } from "react";
import ProjectCreate from "../pages/projects/ProjectCreate";
import ProjectEdit from "../pages/projects/ProjectEdit";
import Navbar from "../components/Navbar";
import TaskList from "../pages/tasks/TaskList";
import TaskCreate from "../pages/tasks/TaskCreate";
import TaskEdit from "../pages/tasks/TaskEdit";
import TaskBoard from "../pages/tasks/TaskBoard";
import ProjectStats from "../pages/projects/ProjectStats";

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" />;
};

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Private routes */}
        <Route
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<ProjectList />} />
          <Route path="/projects/create" element={<ProjectCreate />} />
          <Route path="/projects/:id" element={<ProjectEdit />} />
          <Route path="/projects/:projectId/tasks" element={<TaskList />} />
          <Route
            path="/projects/:projectId/tasks/create"
            element={<TaskCreate />}
          />
          <Route
            path="/projects/:projectId/tasks/:taskId"
            element={<TaskEdit />}
          />
          <Route
            path="/projects/:projectId/taskboard"
            element={<TaskBoard />}
          />
          <Route path="/projects/:id/stats" element={<ProjectStats />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
