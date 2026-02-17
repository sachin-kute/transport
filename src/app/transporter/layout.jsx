"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function TransporterLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [checking, setChecking] = useState(true);

  const nav = [
    { label: "Dashboard", href: "/transporter/dashboard" },
    { label: "Marketplace", href: "/transporter/marketplace" },
    { label: "My Bookings", href: "/transporter/bookings" },
    { label: "Profile", href: "/transporter/profile" },
  ];

  const isActive = (href) => pathname === href;

  useEffect(() => {
    const protect = async () => {
      setChecking(true);

      const { data } = await supabase.auth.getSession();
      const session = data?.session;

      if (!session) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }

      const userId = session.user.id;

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (error || !profile?.role) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }

      // Wrong role -> send to correct dashboard
      if (profile.role !== "transporter") {
        router.replace("/company/dashboard");
        return;
      }

      setChecking(false);
    };

    protect();
  }, [pathname, router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Checking access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Header */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold">Transport Connect</p>
            <p className="text-xs text-slate-300">Role: Transporter</p>
          </div>

          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.push("/");
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Page layout */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <div className="col-span-12 md:col-span-3">
          <div className="bg-white rounded-xl shadow p-4">
            <p className="text-xs font-semibold text-gray-500 mb-3">MENU</p>
            <div className="space-y-2">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-4 py-2 rounded-lg font-medium ${
                    isActive(item.href)
                      ? "bg-blue-600 text-white"
                      : "hover:bg-gray-50 text-gray-900"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="col-span-12 md:col-span-9">{children}</div>
      </div>
    </div>
  );
}
