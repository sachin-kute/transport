"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Button from "@/components/ui/Button";

export default function AppShell({ roleLabel, navItems, children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [name, setName] = useState(""); // optional (full_name / business_name)

  useEffect(() => {
    const load = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData?.session;
      if (!session) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, business_name")
        .eq("id", session.user.id)
        .single();

      const display =
        profile?.business_name || profile?.full_name || session.user.email || "";
      setName(display);
    };

    load();
  }, []);

  const isActive = (href) => pathname === href;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Topbar */}
      <header className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold tracking-tight">Transport Connect</p>
            <p className="text-xs text-slate-300">
              Role: {roleLabel} {name ? `• ${name}` : ""}
            </p>
          </div>

          <Button
            variant="danger"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push("/login");
            }}
          >
            Logout
          </Button>
        </div>
      </header>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="col-span-12 md:col-span-3">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-3">
            <p className="text-xs font-semibold text-gray-500 px-3 py-2 uppercase tracking-wide">
              Menu
            </p>

            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-4 py-2 rounded-lg font-medium transition ${
                    isActive(item.href)
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Content */}
        <main className="col-span-12 md:col-span-9">{children}</main>
      </div>
    </div>
  );
}
