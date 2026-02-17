"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import StatCard from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function TransporterDashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openLoadsCount, setOpenLoadsCount] = useState(0);
  const [requests, setRequests] = useState([]);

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

      const transporterId = session.user.id;

      const { count, error: countErr } = await supabase
        .from("loads")
        .select("id", { count: "exact", head: true })
        .eq("status", "OPEN");

      if (countErr) {
        setLoading(false);
        setError(countErr.message);
        return;
      }

      const { data: reqData, error: reqErr } = await supabase
        .from("load_requests")
        .select(
          `
          id,
          status,
          created_at,
          load:load_id (
            id,
            pickup_location,
            drop_location,
            material_type,
            weight,
            status
          )
        `
        )
        .eq("transporter_id", transporterId)
        .order("created_at", { ascending: false })
        .limit(5);

      setLoading(false);

      if (reqErr) {
        setError(reqErr.message);
        return;
      }

      setOpenLoadsCount(count || 0);
      setRequests(reqData || []);
    };

    run();
  }, [router]);

  const stats = useMemo(() => {
    const accepted = requests.filter((r) => r.status === "ACCEPTED").length;
    const rejected = requests.filter((r) => r.status === "REJECTED").length;
    return { accepted, rejected };
  }, [requests]);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transporter Dashboard</h1>
          <p className="text-gray-500">Track marketplace loads and your bookings</p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/transporter/marketplace"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            Marketplace
          </Link>
          <Link
            href="/transporter/bookings"
            className="border border-gray-200 bg-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-50"
          >
            My Bookings
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-xl border border-red-100">
          {error}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="OPEN Loads in Marketplace" value={loading ? "…" : openLoadsCount} tone="blue" />
        <StatCard label="Recent ACCEPTED" value={loading ? "…" : stats.accepted} tone="green" />
        <StatCard label="Recent REJECTED" value={loading ? "…" : stats.rejected} tone="red" />
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Recent Activity"
          subtitle="Last 5 actions you made"
        />

        {loading ? (
          <div className="p-5 text-gray-600">Loading...</div>
        ) : requests.length === 0 ? (
          <div className="p-5 text-gray-600">
            No activity yet. Accept a load from Marketplace.
          </div>
        ) : (
          <div className="divide-y">
            {requests.map((r) => (
              <div key={r.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">
                    {r.load?.pickup_location} → {r.load?.drop_location}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {r.load?.material_type} • {r.load?.weight} tons
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>

                <Badge tone={r.status === "ACCEPTED" ? "green" : "red"}>
                  {r.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
