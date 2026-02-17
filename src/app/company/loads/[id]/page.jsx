"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function CompanyLoadDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const [load, setLoad] = useState(null);

  const fetchLoad = async () => {
    setError("");
    setMsg("");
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
        company_id,
        pickup_location,
        drop_location,
        material_type,
        weight,
        status,
        created_at,
        booked_transporter_id,
        booked_at,
        delivered_at,
        delivered_by:profiles!loads_booked_transporter_id_fkey(
          full_name,
          business_name,
          phone
        )
      `
      )
      .eq("id", id)
      .eq("company_id", companyId)
      .maybeSingle();

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (!data) {
      setError("Load not found (or you don’t have access).");
      return;
    }

    setLoad(data);
  };

  useEffect(() => {
    if (id) fetchLoad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const transporter = useMemo(() => {
    const t = load?.delivered_by;
    if (!t) return null;
    return {
      name: t.business_name || t.full_name || "Transporter",
      phone: t.phone || "",
    };
  }, [load]);

  // ✅ Company can cancel only if still OPEN (optional)
  const cancelOpenLoad = async () => {
    if (!load) return;
    const ok = confirm("Cancel this OPEN load? It will be removed from marketplace.");
    if (!ok) return;

    setSaving(true);
    setError("");
    setMsg("");

    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData?.session;
    if (!session) {
      router.push("/login");
      return;
    }

    const companyId = session.user.id;

    const { data: updated, error } = await supabase
      .from("loads")
      .update({ status: "CANCELLED" })
      .eq("id", load.id)
      .eq("company_id", companyId)
      .eq("status", "OPEN")
      .select("id,status")
      .maybeSingle();

    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (!updated) {
      setMsg("⚠️ Could not cancel. Maybe it is not OPEN anymore.");
      await fetchLoad();
      return;
    }

    setMsg("✅ Load cancelled.");
    await fetchLoad();
  };

  const statusBadge = (status) => {
    if (status === "OPEN") return "bg-green-100 text-green-700";
    if (status === "BOOKED") return "bg-blue-100 text-blue-700";
    if (status === "DELIVERED") return "bg-purple-100 text-purple-700";
    if (status === "CANCELLED") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Load Details</h1>
          <p className="text-gray-500">Full details for your posted load</p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/company/loads"
            className="border border-gray-300 bg-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-50"
          >
            ← Back
          </Link>
          <Link
            href="/company/dashboard"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            Dashboard
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-5 bg-red-50 text-red-700 p-4 rounded-xl">{error}</div>
      )}

      {msg && (
        <div className="mt-5 bg-green-50 text-green-700 p-4 rounded-xl">
          {msg}
        </div>
      )}

      <div className="mt-6 bg-white rounded-xl shadow overflow-hidden">
        <div className="px-6 py-5 border-b flex items-start justify-between gap-4">
          {loading ? (
            <div className="text-gray-600">Loading...</div>
          ) : load ? (
            <>
              <div>
                <p className="text-xl font-bold text-gray-900">
                  {load.pickup_location} → {load.drop_location}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {load.material_type} • {load.weight} tons
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Posted: {new Date(load.created_at).toLocaleString()}
                </p>
              </div>

              <span
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${statusBadge(
                  load.status
                )}`}
              >
                {load.status}
              </span>
            </>
          ) : null}
        </div>

        {!loading && load && (
          <div className="px-6 py-5 space-y-6">
            {/* Transporter Info */}
            <div className="bg-gray-50 rounded-xl p-4 border">
              <h2 className="font-semibold text-gray-900">Transporter</h2>

              {load.status === "OPEN" ? (
                <p className="text-sm text-gray-600 mt-2">
                  Not booked yet.
                </p>
              ) : transporter ? (
                <div className="mt-2 text-sm text-gray-700">
                  <p>
                    <span className="font-semibold">Booked by:</span>{" "}
                    {transporter.name}
                    {transporter.phone ? ` • ${transporter.phone}` : ""}
                  </p>

                  {load.booked_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      Booked at: {new Date(load.booked_at).toLocaleString()}
                    </p>
                  )}

                  {load.delivered_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      Delivered at: {new Date(load.delivered_at).toLocaleString()}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-600 mt-2">
                  Transporter details not available.
                </p>
              )}
            </div>

            {/* Status timeline */}
            <div>
              <h2 className="font-semibold text-gray-900">Status Timeline</h2>
              <div className="mt-3 grid md:grid-cols-3 gap-3">
                <TimelineCard
                  title="Posted"
                  value={new Date(load.created_at).toLocaleString()}
                />
                <TimelineCard
                  title="Booked"
                  value={load.booked_at ? new Date(load.booked_at).toLocaleString() : "—"}
                />
                <TimelineCard
                  title="Delivered"
                  value={
                    load.delivered_at ? new Date(load.delivered_at).toLocaleString() : "—"
                  }
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Link
                href="/company/loads"
                className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                Back to My Loads
              </Link>

              {load.status === "OPEN" && (
                <button
                  onClick={cancelOpenLoad}
                  disabled={saving}
                  className="bg-red-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  {saving ? "Cancelling..." : "Cancel Load"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TimelineCard({ title, value }) {
  return (
    <div className="bg-white border rounded-xl p-4">
      <p className="text-xs text-gray-500">{title}</p>
      <p className="text-sm font-semibold text-gray-900 mt-1">{value}</p>
    </div>
  );
}
