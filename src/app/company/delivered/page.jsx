"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function CompanyDeliveredPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rows, setRows] = useState([]);

  const loadData = async () => {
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
      .select(
        `
        id,
        pickup_location,
        drop_location,
        material_type,
        weight,
        status,
        created_at,
        booked_transporter_id,
        booked_by:profiles!loads_booked_transporter_id_fkey(
          full_name,
          business_name,
          phone
        )
      `
      )
      .eq("company_id", companyId)
      .eq("status", "DELIVERED")
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setRows(data || []);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Delivered Loads</h1>
          <p className="text-gray-500">
            History of loads marked as delivered (Total: {loading ? "…" : rows.length})
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/company/dashboard"
            className="border border-gray-300 bg-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-50"
          >
            Dashboard
          </Link>
          <Link
            href="/company/loads"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            My Loads
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-5 bg-red-50 text-red-700 p-4 rounded-xl">{error}</div>
      )}

      <div className="mt-6 bg-white rounded-xl shadow overflow-hidden">
        <div className="px-5 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Delivered History</h2>
          <p className="text-sm text-gray-500">Shows transporter details.</p>
        </div>

        {loading ? (
          <div className="p-5 text-gray-600">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="p-5 text-gray-600">No delivered loads yet.</div>
        ) : (
          rows.map((l) => {
            const booked = l.booked_by;
            const bookedName =
              booked?.business_name || booked?.full_name || "Transporter";
            const bookedPhone = booked?.phone || "";

            return (
              <div key={l.id} className="px-5 py-4 border-t">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {l.pickup_location} → {l.drop_location}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {l.material_type} • {l.weight} tons
                    </p>

                    <p className="text-sm text-gray-700 mt-2">
                      <span className="font-semibold">Delivered by:</span>{" "}
                      {booked ? (
                        <>
                          {bookedName}
                          {bookedPhone ? ` • ${bookedPhone}` : ""}
                        </>
                      ) : (
                        <span className="text-gray-500">(Details not available)</span>
                      )}
                    </p>
                  </div>

                  <span className="shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                    DELIVERED
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
