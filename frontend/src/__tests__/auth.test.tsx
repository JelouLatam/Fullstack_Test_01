import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { authApi } from "../api/auth";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AuthProvider } from "../context/AuthContext";
import { session } from "../lib/session";
import { LoginPage } from "../pages/AuthPages";

vi.mock("../api/auth", () => ({ authApi: { login: vi.fn(), register: vi.fn(), me: vi.fn() } }));
const mocked = vi.mocked(authApi);

function renderApp(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<h1>Zona privada</h1>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => vi.clearAllMocks());

describe("Autenticación en la interfaz", () => {
  it("sin sesión, una ruta protegida redirige al login", async () => {
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(screen.queryByText("Zona privada")).not.toBeInTheDocument();
  });

  it("el login valida los campos antes de llamar al servidor", async () => {
    renderApp("/login");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Email inválido")).toBeInTheDocument();
    expect(screen.getByText("La contraseña es obligatoria")).toBeInTheDocument();
    expect(mocked.login).not.toHaveBeenCalled();
  });

  it("un login correcto guarda el token y entra a la zona privada", async () => {
    mocked.login.mockResolvedValue({ token: "abc", user: { id: 1, name: "Ana", email: "ana@test.com" } });
    renderApp("/login");

    await userEvent.type(screen.getByLabelText("Email"), "ana@test.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "Password1");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Zona privada")).toBeInTheDocument();
    expect(session.get()).toBe("abc");
  });

  it("si el servidor rechaza las credenciales muestra el mensaje y no entra", async () => {
    mocked.login.mockRejectedValue(Object.assign(new Error("x"), { isAxiosError: true, response: { status: 401, data: { message: "Credenciales inválidas" } } }));
    renderApp("/login");

    await userEvent.type(screen.getByLabelText("Email"), "ana@test.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "mala");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Credenciales inválidas");
    expect(screen.queryByText("Zona privada")).not.toBeInTheDocument();
  });

  it("con un token guardado válido restaura la sesión al abrir la app", async () => {
    session.set("guardado");
    mocked.me.mockResolvedValue({ id: 1, name: "Ana", email: "ana@test.com" });
    renderApp("/");
    await waitFor(() => expect(screen.getByText("Zona privada")).toBeInTheDocument());
  });

  it("con un token guardado inválido limpia la sesión y manda al login", async () => {
    session.set("vencido");
    mocked.me.mockRejectedValue(new Error("401"));
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(session.get()).toBeNull();
  });
});
