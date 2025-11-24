import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useState, useEffect, useRef } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [showProjectsMenu, setShowProjectsMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowProjectsMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getProjectIdFromPath = () => {
    const match = location.pathname.match(/\/projects\/([^/]+)/);
    return match && match[1] !== "create" ? match[1] : null;
  };

  const projectId = getProjectIdFromPath();
  const isInProject = projectId !== null;

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link
            to="/"
            className="text-xl font-bold hover:text-blue-100 transition"
          >
            Project Manager
          </Link>

          <div className="flex gap-2 items-center">
            {user ? (
              <>
                <Link
                  to="/"
                  className={`hover:bg-blue-700 px-3 py-2 rounded transition ${
                    isActive("/") && location.pathname === "/"
                      ? "bg-blue-700"
                      : ""
                  }`}
                >
                  Dashboard
                </Link>

                {/* Projects Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowProjectsMenu(!showProjectsMenu)}
                    className={`hover:bg-blue-700 px-3 py-2 rounded transition flex items-center gap-1 ${
                      isActive("/projects") && !isInProject ? "bg-blue-700" : ""
                    }`}
                  >
                    Projects
                    <svg
                      className={`w-4 h-4 transition-transform ${
                        showProjectsMenu ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {showProjectsMenu && (
                    <div className="absolute top-full left-0 mt-1 bg-white text-gray-800 rounded shadow-lg py-2 min-w-[200px] z-50">
                      <Link
                        to="/projects"
                        className="block px-4 py-2 hover:bg-gray-100 transition"
                        onClick={() => setShowProjectsMenu(false)}
                      >
                        📋 All Projects
                      </Link>
                      <Link
                        to="/projects/create"
                        className="block px-4 py-2 hover:bg-gray-100 transition"
                        onClick={() => setShowProjectsMenu(false)}
                      >
                        ➕ Create Project
                      </Link>
                    </div>
                  )}
                </div>

                {/* Quick Links when in a project */}
                {isInProject && (
                  <>
                    <div className="h-6 w-px bg-blue-400 mx-2"></div>
                    <Link
                      to={`/projects/${projectId}/tasks`}
                      className={`hover:bg-blue-700 px-3 py-2 rounded transition text-sm ${
                        location.pathname === `/projects/${projectId}/tasks` ||
                        (location.pathname.includes(
                          `/projects/${projectId}/tasks/`
                        ) &&
                          !location.pathname.includes("/taskboard"))
                          ? "bg-blue-700"
                          : ""
                      }`}
                    >
                      📝 Tasks
                    </Link>
                    <Link
                      to={`/projects/${projectId}/taskboard`}
                      className={`hover:bg-blue-700 px-3 py-2 rounded transition text-sm ${
                        location.pathname.includes("/taskboard")
                          ? "bg-blue-700"
                          : ""
                      }`}
                    >
                      📊 Board
                    </Link>
                    <Link
                      to={`/projects/${projectId}/stats`}
                      className={`hover:bg-blue-700 px-3 py-2 rounded transition text-sm ${
                        location.pathname.includes("/stats")
                          ? "bg-blue-700"
                          : ""
                      }`}
                    >
                      📈 Stats
                    </Link>
                    <Link
                      to={`/projects/${projectId}/tasks/create`}
                      className={`bg-green-500 hover:bg-green-600 px-3 py-2 rounded transition text-sm ${
                        location.pathname ===
                        `/projects/${projectId}/tasks/create`
                          ? "bg-green-700"
                          : ""
                      }`}
                    >
                      ➕ New Task
                    </Link>
                    <Link
                      to={`/projects/${projectId}`}
                      className={`bg-blue-500 hover:bg-blue-700 px-3 py-2 rounded transition text-sm ${
                        location.pathname === `/projects/${projectId}`
                          ? "bg-blue-800"
                          : ""
                      }`}
                    >
                      ⚙️ Settings
                    </Link>
                  </>
                )}

                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-blue-400">
                  <span className="text-sm">
                    <span className="text-blue-200">Hello,</span>{" "}
                    <span className="font-semibold">{user.name}</span>
                  </span>
                  <button
                    onClick={logout}
                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition text-sm font-medium"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`hover:bg-blue-700 px-4 py-2 rounded transition ${
                    isActive("/login") ? "bg-blue-700" : ""
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className={`bg-white text-blue-600 hover:bg-gray-100 px-4 py-2 rounded transition font-semibold ${
                    isActive("/register") ? "bg-gray-100" : ""
                  }`}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
