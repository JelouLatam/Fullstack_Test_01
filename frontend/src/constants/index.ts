export const COLORS = {
  // Primary colors
  PRIMARY: {
    DEFAULT: "#1A73E8",
    HOVER: "#1557B0",
    LIGHT: "#34A3FF",
    DARK: "#1557B0",
    DARKEST: "#0F172A",
    TASKFLOW: "#4FAFC3",
    TASKFLOW_HOVER: "#3d9fb3",
  },
  // Secondary colors
  SECONDARY: {
    DEFAULT: "#1557B0",
    HOVER: "#0F4A8C",
  },
  // Accent colors
  ACCENT: {
    LIGHT: "#34A3FF",
  },
  // UI Colors
  UI: {
    BORDER: "#E2E8F0",
    BORDER_LIGHT: "#D7D7D6",
    BACKGROUND: "#F8FAFC",
    BACKGROUND_LIGHT: "#f5f5f5",
    TOOLTIP_BG: "#0F172A",
  },
  // Status colors
  STATUS: {
    SUCCESS: "#16A34A",
    ERROR: "#DC2626",
    WARNING: "#F59E0B",
    INFO: "#0284C7",
  },
} as const;

// Routes
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  TWO_FACTOR_AUTH: "/two-factor-auth",
  RESET_PASSWORD: "/reset-password",
  DASHBOARD: "/dashboard",
  PROJECTS: "/projects",
  TASKS: "/tasks",
  USER_MANAGEMENT: "/user-management",
  ERROR_404: "/404",
  ERROR_500: "/500",
} as const;

// API Configuration
export const API_CONFIG = {
  REFETCH_INTERVAL: 30000, // 30 seconds
  STALE_TIME: 5 * 60 * 1000, // 5 minutes
  RETRY: 1,
} as const;

// Toast Configuration
export const TOAST_CONFIG = {
  DURATION: 4000,
  ERROR_DURATION: 6000,
  POSITION: "top-right" as const,
  STYLES: {
    background: "#fff",
    color: "#333",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  },
  ICON_THEMES: {
    SUCCESS: {
      primary: "#008fff",
      secondary: "#fff",
    },
    ERROR: {
      primary: "#ef4444",
      secondary: "#fff",
    },
  },
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
} as const;

// Tooltip Configuration
export const TOOLTIP_CONFIG = {
  DELAY: 200,
  MIN_WIDTH: 200,
  MAX_WIDTH: 448, // max-w-md
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: "token",
  SIDEBAR_COLLAPSED: "sidebarCollapsed",
  SIDEBAR_PINNED: "sidebarPinned",
  TASKS_VIEW: "tasksView", // "grid" | "list" | "board"
} as const;

// Form Validation
export const FORM_LIMITS = {
  DESCRIPTION_MAX_LENGTH: 2000,
} as const;

// Timing Constants
export const TIMING = {
  TOKEN_EXPIRATION_BUFFER_MS: 60000, // 1 minute safety buffer
  NAVIGATION_DELAY_MS: 2000, // 2 seconds
} as const;
