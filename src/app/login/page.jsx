"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    const userId = data?.user?.id;
    if (!userId) {
      router.push("/");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    const role =
      profile?.role ||
      data.user.user_metadata?.role ||
      data.user.app_metadata?.role ||
      "transporter";

    if (role === "company") router.push("/company/dashboard");
    else router.push("/transporter/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] via-[#020617] to-[#03142c] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 justify-center">
            <span className="text-2xl">🚚</span>
            <h1 className="text-2xl font-bold text-white">Transport Connect</h1>
          </div>
          <p className="text-white/60 mt-1 text-sm">Login to continue</p>
        </div>

        <div className="bg-white/5 border border-white/10 backdrop-blur rounded-2xl shadow-xl p-6">
          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-200 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4" autoComplete="off">
            <input
              type="text"
              name="fake_user"
              autoComplete="username"
              className="hidden"
            />
            <input
              type="password"
              name="fake_pass"
              autoComplete="new-password"
              className="hidden"
            />

            <div>
              <label className="text-white/70 text-sm">Email</label>
              <input
                type="email"
                name="email"
                autoComplete="email"
                className="mt-1 w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-white/70 text-sm">Password</label>

              <div className="mt-1 relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 pr-12 text-white outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm">
            <Link href="/" className="text-white/60 hover:text-white">
              ← Back to Home
            </Link>
            <p className="text-white/60">
              Don’t have an account?{" "}
              <Link href="/signup" className="text-blue-400 hover:text-blue-300">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-white/40 text-xs mt-6">
          Secure login powered by Supabase
        </p>
      </div>
    </div>
  );
}
