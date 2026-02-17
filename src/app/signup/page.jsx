"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

function strengthScore(pw) {
  if (!pw) return 0;

  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  return Math.min(score, 5);
}

function strengthLabel(score) {
  if (score <= 1) return "Weak";
  if (score === 2) return "Fair";
  if (score === 3) return "Good";
  if (score === 4) return "Strong";
  return "Very Strong";
}

function strengthBarClass(score) {
  // no custom colors needed; just use a few tailwind defaults
  if (score <= 1) return "bg-red-500";
  if (score === 2) return "bg-yellow-500";
  if (score === 3) return "bg-blue-500";
  return "bg-green-500";
}

export default function SignupPage() {
  const router = useRouter();

  const [role, setRole] = useState("transporter");

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const score = useMemo(() => strengthScore(password), [password]);
  const label = useMemo(() => strengthLabel(score), [score]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setMsg("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role } },
    });

    if (error) {
      setLoading(false);
      setError(error.message);
      return;
    }

    const userId = data?.user?.id;

    if (userId) {
      const { error: profErr } = await supabase.from("profiles").upsert({
        id: userId,
        role,
        full_name: fullName || null,
        business_name: businessName || null,
        phone: phone || null,
      });

      if (profErr) {
        setLoading(false);
        setError(profErr.message);
        return;
      }
    }

    setLoading(false);
    setMsg("✅ Account created! Please login.");
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] via-[#020617] to-[#03142c] flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 justify-center">
            <span className="text-2xl">🚚</span>
            <h1 className="text-2xl font-bold text-white">Transport Connect</h1>
          </div>
          <p className="text-white/60 mt-1 text-sm">Create your account</p>
        </div>

        <div className="bg-white/5 border border-white/10 backdrop-blur rounded-2xl shadow-xl p-6">
          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-200 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}
          {msg && (
            <div className="mb-4 bg-green-500/10 border border-green-500/30 text-green-200 px-4 py-3 rounded-xl text-sm">
              {msg}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setRole("company")}
              className={`rounded-xl px-4 py-3 font-semibold border transition ${
                role === "company"
                  ? "bg-blue-600 text-white border-blue-500"
                  : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"
              }`}
            >
              Company
            </button>
            <button
              type="button"
              onClick={() => setRole("transporter")}
              className={`rounded-xl px-4 py-3 font-semibold border transition ${
                role === "transporter"
                  ? "bg-blue-600 text-white border-blue-500"
                  : "bg-white/5 text-white/70 border-white/10 hover:bg-white/10"
              }`}
            >
              Transporter
            </button>
          </div>

          <form onSubmit={handleSignup} className="space-y-4" autoComplete="off">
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

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-white/70 text-sm">Full Name</label>
                <input
                  name="full_name_no_autofill"
                  autoComplete="off"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="text-white/70 text-sm">Phone</label>
                <input
                  name="phone_no_autofill"
                  autoComplete="off"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter phone"
                />
              </div>
            </div>

            <div>
              <label className="text-white/70 text-sm">Business Name</label>
              <input
                name="business_name"
                autoComplete="organization"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="mt-1 w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={role === "company" ? "ABC Traders" : "KuteTransport"}
              />
              <p className="text-xs text-white/40 mt-2">
                This will show in booking details.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-white/70 text-sm">Email</label>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="text-white/70 text-sm">Password</label>

                <div className="mt-1 relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-white/10 border border-white/10 px-4 py-3 pr-12 text-white outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Minimum 6 characters"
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

                {/* ✅ strength meter */}
                <div className="mt-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-white/50">
                      Strength: <span className="text-white/80">{label}</span>
                    </p>
                    <p className="text-xs text-white/40">{password.length} chars</p>
                  </div>

                  <div className="mt-2 h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strengthBarClass(score)} transition-all`}
                      style={{ width: `${(score / 5) * 100}%` }}
                    />
                  </div>

                  <p className="text-xs text-white/40 mt-2">
                    Tip: use uppercase, number, and symbol for stronger password.
                  </p>
                </div>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm">
            <Link href="/" className="text-white/60 hover:text-white">
              ← Back to Home
            </Link>
            <p className="text-white/60">
              Already have an account?{" "}
              <Link href="/login" className="text-blue-400 hover:text-blue-300">
                Login
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-white/40 text-xs mt-6">
          By signing up, you agree to basic usage policies.
        </p>
      </div>
    </div>
  );
}
