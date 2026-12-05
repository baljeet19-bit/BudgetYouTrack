import { useState } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout from "../components/AuthLayout.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({
        email,
        password,
      });

      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login failed. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to manage your budget."
    >
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-email" className="block text-sm font-bold">
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          placeholder="you@example.com"
          className="mt-2 h-14 w-full rounded-[2px] border border-[#cbbda9] bg-transparent px-4 text-base placeholder:text-[#75695d]"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordField
          id="login-password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          className="mt-8 h-14 w-full rounded-[2px] bg-[#a63510] font-bold text-white hover:bg-[#8b2d0e]"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <div className="mt-7 flex flex-col items-start gap-x-4 gap-y-1 text-[#6c5f53] sm:flex-row">
        <span>New to BudgetYouTrack?</span>
        <Link
          to="/register"
          className="font-bold text-[#a63510] hover:underline"
        >
          Create an account
        </Link>
      </div>
    </AuthLayout>
  );
}
