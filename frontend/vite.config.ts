import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const getPort = () => {
    const port = env.VITE_PORT || "5173";
    const parsedPort = parseInt(port, 10);
    if (isNaN(parsedPort)) {
      throw new Error(`Invalid VITE_PORT value: ${port}. Must be a number.`);
    }
    return parsedPort;
  };

  const getBackendUrl = () => {
    const url = env.VITE_API_BACKEND_URL || "http://localhost:3000";
    if (!url) {
      throw new Error(
        "Missing required environment variable: VITE_API_BACKEND_URL"
      );
    }
    return url;
  };

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@components": path.resolve(__dirname, "./src/components"),
        "@pages": path.resolve(__dirname, "./src/pages"),
        "@hooks": path.resolve(__dirname, "./src/hooks"),
        "@store": path.resolve(__dirname, "./src/store"),
        "@services": path.resolve(__dirname, "./src/services"),
        "@types": path.resolve(__dirname, "./src/types"),
        "@utils": path.resolve(__dirname, "./src/utils"),
        "@constants": path.resolve(__dirname, "./src/constants"),
      },
    },
    server: {
      port: getPort(),
      proxy: {
        "/api": {
          target: getBackendUrl(),
          changeOrigin: true,
        },
      },
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/tests/setup.ts",
    },
  };
});
