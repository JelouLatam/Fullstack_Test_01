import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import axios from "axios";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register(form);
      navigate("/login");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Error creating account");
      } else {
        setError("Error creating account");
      }
    }

    setLoading(false);
  };

  return (
    <div className="w-full max-w-sm bg-white shadow-md p-6 rounded">
      <h1 className="text-2xl font-bold mb-4 text-center">Create Account</h1>

      {error && (
        <p className="bg-red-100 text-red-600 p-2 rounded mb-3 text-sm">
          {error}
        </p>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          className="w-full border rounded p-2"
          placeholder="Your Name"
          value={form.name}
          onChange={onChange}
        />

        <input
          type="email"
          name="email"
          className="w-full border rounded p-2"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
        />

        <input
          type="password"
          name="password"
          className="w-full border rounded p-2"
          placeholder="Password (min 6 chars)"
          value={form.password}
          onChange={onChange}
        />

        <button
          type="submit"
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
          disabled={loading}
        >
          {loading ? "Loading..." : "Create Account"}
        </button>
      </form>

      <p className="text-center text-sm mt-4">
        Already have an account?{" "}
        <Link to="/login" className="text-blue-600 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
