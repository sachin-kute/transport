"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function TransporterLoadDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState(null);

  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setError("");
    setMsg("");
    setLoading(true);

    const { data: sessionData } = await supabase.auth.getSession();
    const s = sessionData?.session;
    setSession(s);

    if (!s) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("loads")
      .select(
        "id,pickup_location,drop_location,material_type,weight,status,created_at,booked_transporter_id,booked_at,delivered_at"
      )
      .eq("id", id)
      .maybeSingle();

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (!data) {
      setError("Load not found.");
      return;
    }

    setRow(data);
  };

  useEffect(() => {
    if (id) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const acceptAndBook = async () => {
    if (!session || !row) return;

    setSaving(true);
    setError("");
    setMsg("");

    const transporterId = session.user.id;

    const { data: updated, error: updError } = await supabase
      .from("loads")
      .update({
      status: "BOOKED",
      booked_transporter_id: transporterId,
      booked_at: new Date().toISOString(),
      })

      .eq("id", row.id)
      .eq("status", "OPEN")
      .is("booked_transporter_id", null)
      .select("id,status,booked_transporter_id,booked_at")
      .maybeSingle();

    setSaving(false);

    if (updError) {
      setError(updError.message);
      return;
    }

    if (!updated) {
      setMsg("⚠️ This load was already booked by someone else or is not OPEN.");
      await load();
      return;
    }

    setMsg("✅ Booked successfully!");
    router.push("/transporter/bookings");
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Load Details</h1>
          <p className="text-gray-500">Review before booking</p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/transporter/marketplace"
            className="border border-gray-300 bg-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-50"
          >
            Marketplace
          </Link>
          <Link
            href="/transporter/bookings"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            My Bookings
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-5 bg-red-50 text-red-700 p-4 rounded-xl">
          <b>Error:</b> {error}
        </div>
      )}

      {msg && (
        <div className="mt-5 bg-green-50 text-green-700 p-4 rounded-xl">
          {msg}
        </div>
      )}

      <div className="mt-6 bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <div className="p-6 text-gray-600">Loading...</div>
        ) : !row ? (
          <div className="p-6 text-gray-600">No data</div>
        ) : (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-bold text-gray-900">
                  {row.pickup_location} → {row.drop_location}
                </p>
                <p className="text-gray-600 mt-1">
                  {row.material_type} • {row.weight} tons
                </p>
                <p className="text-xs text-gray-500 mt-3">
                  Posted: {new Date(row.created_at).toLocaleString()}
                </p>
              </div>

              <span
                className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                  row.status === "OPEN"
                    ? "bg-green-100 text-green-700"
                    : row.status === "BOOKED"
                    ? "bg-blue-100 text-blue-700"
                    : row.status === "DELIVERED"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {row.status}
              </span>
            </div>

            <div className="mt-6">
              {row.status === "OPEN" ? (
                <button
                  onClick={acceptAndBook}
                  disabled={saving}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? "Booking..." : "Accept & Book"}
                </button>
              ) : (
                <p className="text-sm text-gray-600">
                  This load is not OPEN anymore.
                </p>
              )}
            </div>

            <p className="text-xs text-gray-400 mt-4">
              Note: Booking works only if load is still OPEN.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
