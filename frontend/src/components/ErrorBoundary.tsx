import { Component, type ErrorInfo, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "@constants";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  redirectTo500: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    redirectTo500: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, redirectTo500: true };
  }

  public componentDidCatch(error: Error, _errorInfo: ErrorInfo) {
    // TODO: Send error to logging service (Sentry, etc.)
    this.setState({
      error: error,
    });
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Redirigir a /500
      if (this.state.redirectTo500) {
        return (
          <Navigate
            to={ROUTES.ERROR_500}
            state={{
              error: this.state.error?.message || "Error desconocido",
              stack: this.state.error?.stack,
            }}
            replace
          />
        );
      }

      // Fallback por si acaso
      return <Navigate to={ROUTES.ERROR_500} replace />;
    }

    return this.props.children;
  }
}

