import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "../Login";
import * as authService from "@services/authService";
import { useAuthStore } from "@store/authStore";
import { RouterWrapper } from "../../tests/testUtils";

// Mock dependencies
vi.mock("@services/authService");
vi.mock("@store/authStore");
vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("LoginPage", () => {
  const mockSetAuth = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuthStore as unknown as { mockReturnValue: (value: unknown) => void }).mockReturnValue({
      login: mockSetAuth,
    });
  });

  it("should render login form", () => {
    render(
      <RouterWrapper>
        <LoginPage />
      </RouterWrapper>
    );

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
  });

  it("should show validation errors for empty fields", async () => {
    const user = userEvent.setup();
    render(
      <RouterWrapper>
        <LoginPage />
      </RouterWrapper>
    );

    const submitButton = screen.getByRole("button", { name: /log in/i });
    
    await act(async () => {
      await user.click(submitButton);
    });

    await waitFor(() => {
      expect(screen.getByText(/email inválido/i)).toBeInTheDocument();
    });
  });

  it("should submit form with valid data", async () => {
    const user = userEvent.setup();
    const mockResponse = {
      token: "test-token",
      user: {
        id: "user-id",
        email: "test@example.com",
        name: "Test User",
      },
    };

    (authService.login as unknown as { mockResolvedValue: (value: unknown) => void }).mockResolvedValue(mockResponse);

    render(
      <RouterWrapper>
        <LoginPage />
      </RouterWrapper>
    );

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /log in/i });

    await act(async () => {
      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Test1234");
      await user.click(submitButton);
    });

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "Test1234",
      });
    });
  });

  it("should toggle password visibility", async () => {
    const user = userEvent.setup();
    render(
      <RouterWrapper>
        <LoginPage />
      </RouterWrapper>
    );

    const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
    const toggleButton = screen.getByRole("button", { name: /mostrar contraseña/i });

    expect(passwordInput.type).toBe("password");

    await act(async () => {
      await user.click(toggleButton);
    });

    await waitFor(() => {
      expect(passwordInput.type).toBe("text");
    });
  });
});

