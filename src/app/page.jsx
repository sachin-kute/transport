"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [postedLoads, setPostedLoads] = useState(0);
  const [acceptedLoads, setAcceptedLoads] = useState(0);
  const [deliveredLoads, setDeliveredLoads] = useState(0);

  useEffect(() => {
    const run = async () => {
      // session
      const { data } = await supabase.auth.getSession();
      setSession(data?.session || null);

      // stats
      setLoadingStats(true);

      const { count: posted } = await supabase
        .from("loads")
        .select("*", { count: "exact", head: true });

      const { count: accepted } = await supabase
        .from("load_requests")
        .select("*", { count: "exact", head: true })
        .eq("status", "ACCEPTED");

      const { count: delivered } = await supabase
        .from("loads")
        .select("*", { count: "exact", head: true })
        .eq("status", "DELIVERED");

      setPostedLoads(posted || 0);
      setAcceptedLoads(accepted || 0);
      setDeliveredLoads(delivered || 0);

      setLoadingStats(false);
    };

    run();

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });

    return () => sub?.subscription?.unsubscribe();
  }, []);

  const goDashboard = async () => {
    const { data } = await supabase.auth.getSession();
    const s = data?.session;

    if (!s) {
      router.push("/login");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", s.user.id)
      .maybeSingle();

    const role =
      profile?.role ||
      s.user.user_metadata?.role ||
      s.user.app_metadata?.role ||
      "transporter";

    if (role === "company") router.push("/company/dashboard");
    else router.push("/transporter/dashboard");
  };

  const findLoads = async () => {
    const { data } = await supabase.auth.getSession();
    const s = data?.session;

    if (!s) {
      router.push("/login");
      return;
    }

    router.push("/transporter/marketplace");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#020617] via-[#020617] to-[#03142c] text-white flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#020617]/85 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="font-bold text-lg">🚚 Transport Connect</p>
            <p className="text-xs text-white/60">Load posting & booking system</p>
          </div>

          {/* ✅ If NOT logged in → show Login + Signup */}
          {!session ? (
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-sm text-white/80 hover:text-white">
                Login
              </Link>
              <Link
                href="/signup"
                className="bg-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="bg-red-600 px-4 py-2 rounded-lg font-semibold hover:bg-red-700"
            >
              Logout
            </button>
          )}
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Smart Transport <br />
            <span className="text-blue-400">Management Platform</span>
          </h1>

          <p className="text-white/70 max-w-2xl mb-8">
            Companies post loads. Transporters accept loads and bookings happen instantly.
            Simple workflow, clean UI, secured with Supabase RLS.
          </p>

          <div className="flex gap-4 mb-10">
            <button
              onClick={goDashboard}
              className="bg-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-blue-700"
            >
              Go to Dashboard
            </button>

            <button
              onClick={findLoads}
              className="border border-white/20 px-6 py-3 rounded-xl font-semibold hover:bg-white/5"
            >
              Find Loads
            </button>
          </div>

          <p className="text-sm text-white/50 mb-4">Platform Stats (till now)</p>

          <div className="grid md:grid-cols-3 gap-6">
            <StatCard title="DELIVERED LOADS" value={deliveredLoads} />
            <StatCard title="POSTED LOADS" value={postedLoads} />
            <StatCard title="ACCEPTED LOADS" value={acceptedLoads} />
          </div>

          {loadingStats && (
            <p className="text-xs text-white/40 mt-6">Loading stats...</p>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 py-6 text-center text-white/50 text-sm">
        © {new Date().getFullYear()} Transport Connect
      </footer>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
      <p className="text-xs text-white/50">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
