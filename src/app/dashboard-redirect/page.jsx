"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function DashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    const go = async () => {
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

      if (role === "company") router.replace("/company/dashboard");
      else router.replace("/transporter/dashboard");
    };

    go();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      Redirecting...
    </div>
  );
}
