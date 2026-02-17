"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Navbar({ role }) {
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <nav className="flex items-center justify-between bg-gray-900 text-white px-6 py-4">
      <h1 className="font-bold text-lg">Transport System</h1>

      <div className="flex gap-4 items-center">
        {/* COMPANY NAVIGATION */}
        {(role === "company_owner" || role === "company_staff") && (
          <>
            <Link href="/dashboard/company/loads">Loads</Link>
            <Link href="/dashboard/company/create">Create Load</Link>
            <Link href="/dashboard/company/requests">Requests</Link>
          </>
        )}

        {/* TRANSPORTER NAVIGATION */}
        {role === "transporter" && (
          <>
            <Link href="/dashboard/transporter/marketplace">
              Marketplace
            </Link>
            <Link href="/dashboard/transporter/bookings">Bookings</Link>
          </>
        )}

        <button
          onClick={handleLogout}
          className="bg-red-600 px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
