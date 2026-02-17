"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function CompanyDashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loads, setLoads] = useState([]);

  useEffect(() => {
    const run = async () => {
      setError("");
      setLoading(true);

      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData?.session;

      if (!session) {
        router.push("/login");
        return;
      }

      const companyId = session.user.id;

      const { data, error } = await supabase
        .from("loads")
        .select("id, pickup_location, drop_location, material_type, weight, status, created_at")
        .eq("company_id", companyId)
        .order("created_at", { ascending: false });

      setLoading(false);

      if (error) {
        setError(error.message);
        return;
      }

      setLoads(data || []);
    };

    run();
  }, [router]);

  const stats = useMemo(() => {
    const total = loads.length;
    const open = loads.filter((l) => l.status === "OPEN").length;
    const booked = loads.filter((l) => l.status === "BOOKED").length;
    const delivered = loads.filter((l) => l.status === "DELIVERED").length;
    return { total, open, booked, delivered };
  }, [loads]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Company Dashboard</h1>
            <p className="text-gray-500">Manage your posted loads</p>
          </div>
        </div>

        {/* Errors */}
        {error && (
          <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-xl">{error}</div>
        )}

        {/* Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Loads" value={loading ? "…" : stats.total} />
          <StatCard title="OPEN" value={loading ? "…" : stats.open} tone="green" />
          <StatCard title="BOOKED" value={loading ? "…" : stats.booked} tone="blue" />
          <StatCard title="DELIVERED" value={loading ? "…" : stats.delivered} tone="purple" />
        </div>

        {/* Quick Actions */}
        <div className="mt-6 bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <Link
              href="/company/create"
              className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 text-center"
            >
              + Create Load
            </Link>

            <Link
              href="/company/loads"
              className="border border-gray-300 bg-white px-5 py-3 rounded-lg font-semibold hover:bg-gray-50 text-center"
            >
              My Loads
            </Link>

            <Link
              href="/company/delivered"
              className="border border-gray-300 bg-white px-5 py-3 rounded-lg font-semibold hover:bg-gray-50 text-center"
            >
              Delivered History
            </Link>
          </div>
        </div>

        {/* Recent Loads Preview */}
        <div className="mt-6 bg-white rounded-xl shadow overflow-hidden">
          <div className="px-5 py-4 border-b">
            <h3 className="font-semibold text-gray-900">Recent Loads</h3>
            <p className="text-sm text-gray-500">Last 5 loads you posted</p>
          </div>

          {loading ? (
            <div className="p-5 text-gray-600">Loading...</div>
          ) : loads.length === 0 ? (
            <div className="p-5 text-gray-600">No loads yet.</div>
          ) : (
            loads.slice(0, 5).map((l) => (
              <div key={l.id} className="px-5 py-4 border-t">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {l.pickup_location} → {l.drop_location}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {l.material_type} • {l.weight} tons
                    </p>
                  </div>

                  <span className={statusBadge(l.status)}>{l.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, tone }) {
  const toneClass =
    tone === "green"
      ? "text-green-600"
      : tone === "blue"
      ? "text-blue-600"
      : tone === "purple"
      ? "text-purple-600"
      : "text-gray-900";

  return (
    <div className="bg-white rounded-xl shadow p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-3xl font-bold mt-1 ${toneClass}`}>{value}</p>
    </div>
  );
}

function statusBadge(status) {
  if (status === "OPEN")
    return "shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700";
  if (status === "BOOKED")
    return "shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700";
  if (status === "DELIVERED")
    return "shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700";
  return "shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700";
}
