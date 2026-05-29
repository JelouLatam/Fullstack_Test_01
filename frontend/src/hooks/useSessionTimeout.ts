import { useEffect, useRef } from "react";
import { useAuthStore } from "@store/authStore";
import { isTokenExpired, getTokenTimeRemaining } from "@utils/token";
import { ROUTES } from "@constants";
import toast from "react-hot-toast";

/**
 * Inactivity timeout before logout (30 minutes)
 */
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

/**
 * Warning time before inactivity logout (30 seconds before)
 */
const INACTIVITY_WARNING_TIME = 30 * 1000; // 30 seconds

/**
 * Interval to check token expiration (every minute)
 */
const TOKEN_CHECK_INTERVAL = 60 * 1000; // 1 minute

/**
 * Hook para manejar el cierre de sesión automático por:
 * 1. Expiración del token JWT
 * 2. Inactividad del usuario
 */
export const useSessionTimeout = () => {
  const { token, logout, isAuthenticated } = useAuthStore();
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
  const tokenCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const warningShownRef = useRef<boolean>(false);

  const handleLogout = () => {
    logout();
    const currentPath = window.location.pathname;
    if (currentPath !== ROUTES.LOGIN && currentPath !== ROUTES.REGISTER) {
      window.location.replace(ROUTES.LOGIN);
      toast.error(
        "Tu sesión ha expirado. Por favor, inicia sesión nuevamente."
      );
    }
  };

  const resetInactivityTimer = () => {
    lastActivityRef.current = Date.now();
    warningShownRef.current = false;

    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
    }

    if (isAuthenticated && token) {
      const warningTime = INACTIVITY_TIMEOUT - INACTIVITY_WARNING_TIME;
      warningTimerRef.current = setTimeout(() => {
        if (!warningShownRef.current) {
          toast.error(
            "Tu sesión se cerrará por inactividad en 30 segundos. Mueve el mouse o interactúa con la página para mantener tu sesión activa.",
            { duration: 10000 }
          );
          warningShownRef.current = true;
        }
      }, warningTime);

      inactivityTimerRef.current = setTimeout(() => {
        handleLogout();
      }, INACTIVITY_TIMEOUT);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    const checkTokenExpiration = () => {
      if (isTokenExpired(token)) {
        handleLogout();
        return;
      }

      const timeRemaining = getTokenTimeRemaining(token);
      if (timeRemaining > 0 && timeRemaining < 5 * 60 * 1000) {
        const minutesLeft = Math.ceil(timeRemaining / (60 * 1000));
        toast.error(
          `Tu sesión expirará en ${minutesLeft} minuto${minutesLeft > 1 ? "s" : ""}.`,
          { duration: 5000 }
        );
      }
    };

    checkTokenExpiration();

    tokenCheckIntervalRef.current = setInterval(
      checkTokenExpiration,
      TOKEN_CHECK_INTERVAL
    );

    return () => {
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const activityEvents = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click",
    ];

    const handleActivity = () => {
      resetInactivityTimer();
    };

    activityEvents.forEach((event) => {
      document.addEventListener(event, handleActivity, true);
    });

    resetInactivityTimer();

    return () => {
      activityEvents.forEach((event) => {
        document.removeEventListener(event, handleActivity, true);
      });
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      if (warningTimerRef.current) {
        clearTimeout(warningTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      if (warningTimerRef.current) {
        clearTimeout(warningTimerRef.current);
        warningTimerRef.current = null;
      }
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
        tokenCheckIntervalRef.current = null;
      }
      warningShownRef.current = false;
    }
  }, [isAuthenticated]);
};
