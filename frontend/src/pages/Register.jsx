import { useState } from "react";
import { Link, useNavigate } from "react-router";

import AuthLayout from "../components/AuthLayout.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { registerUser } from "../services/authService";

const inputClass =
  "mt-2 h-14 w-full rounded-[2px] border border-[#cbbda9] bg-transparent px-4 text-base placeholder:text-[#75695d]";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (loading) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      navigate("/login", { replace: true });

    } catch (error) {
      setError(
        error.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create an account"
      description="Start tracking your spending and budgets."
    >
      <form onSubmit={handleRegister}>

        {/* Name */}
        <div className="mb-5">
          <label
            htmlFor="register-name"
            className="block text-sm font-bold"
          >
            Name
          </label>

          <input
            id="register-name"
            name="name"
            autoComplete="name"
            maxLength={255}
            placeholder="Your name"
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        {/* Email */}
        <label
          htmlFor="register-email"
          className="block text-sm font-bold"
        >
          Email address
        </label>

        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={inputClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* Password */}
        <PasswordField
          id="register-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {/* Confirm Password */}
        <PasswordField
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="mt-8 h-14 w-full rounded-[2px] bg-[#a63510] font-bold text-white hover:bg-[#8b2d0e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

      </form>

      <div className="mt-7 flex flex-col items-start gap-x-4 gap-y-1 text-[#6c5f53] sm:flex-row">
        <span>Already have an account?</span>

        <Link
          to="/login"
          className="font-bold text-[#a63510] hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
}