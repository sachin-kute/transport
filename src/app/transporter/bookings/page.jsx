"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function TransporterBookingsPage() {
  const router = useRouter();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [savingId, setSavingId] = useState(null);

  const loadBookings = async () => {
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

    const transporterId = s.user.id;

    const { data, error } = await supabase
      .from("loads")
      .select(
        "id,pickup_location,drop_location,material_type,weight,status,created_at,booked_at,delivered_at"
      )
      .eq("booked_transporter_id", transporterId)
      .in("status", ["BOOKED", "DELIVERED"])
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setRows(data || []);
  };

  useEffect(() => {
    loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMarkDelivered = async (loadId) => {
    if (!session) return;

    const ok = confirm("Mark this load as DELIVERED?");
    if (!ok) return;

    setSavingId(loadId);
    setError("");
    setMsg("");

    const transporterId = session.user.id;

    const { data: updated, error: updError } = await supabase
      .from("loads")
      .update({
        status: "DELIVERED",
        delivered_at: new Date().toISOString(), // ✅ IMPORTANT
      })
      .eq("id", loadId)
      .eq("status", "BOOKED")
      .eq("booked_transporter_id", transporterId)
      .select("id,status,delivered_at")
      .maybeSingle();

    setSavingId(null);

    if (updError) {
      setError(updError.message);
      return;
    }

    if (!updated) {
      setMsg("⚠️ Could not mark delivered. Maybe it is not BOOKED anymore.");
      await loadBookings();
      return;
    }

    setMsg("✅ Marked as DELIVERED. Company will see it in Delivered section.");
    await loadBookings();
  };

  const handleCancelBooking = async (loadId) => {
    if (!session) return;

    const ok = confirm("Cancel this booking? It will become OPEN again.");
    if (!ok) return;

    setSavingId(loadId);
    setError("");
    setMsg("");

    const transporterId = session.user.id;

    const { data: updated, error: updError } = await supabase
      .from("loads")
      .update({
        status: "OPEN",
        booked_transporter_id: null,
        booked_at: null,       // ✅ RESET
        delivered_at: null,    // ✅ RESET (safe)
      })
      .eq("id", loadId)
      .eq("status", "BOOKED")
      .eq("booked_transporter_id", transporterId)
      .select("id,status,booked_transporter_id")
      .maybeSingle();

    if (updError) {
      setSavingId(null);
      setError(updError.message);
      return;
    }

    if (!updated) {
      setSavingId(null);
      setMsg("⚠️ Could not cancel. Maybe it is not BOOKED anymore.");
      await loadBookings();
      return;
    }

    await supabase
      .from("load_requests")
      .update({ status: "CANCELED" })
      .eq("load_id", loadId)
      .eq("transporter_id", transporterId);

    setSavingId(null);
    setMsg("✅ Booking canceled. Load is OPEN again.");
    await loadBookings();
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500">Booked + Delivered loads</p>
        </div>

        <Link
          href="/transporter/marketplace"
          className="border border-gray-300 bg-white px-4 py-2 rounded-lg font-semibold hover:bg-gray-50"
        >
          Marketplace
        </Link>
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
        <div className="px-5 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Your Booked Loads</h2>
          <p className="text-sm text-gray-500">
            Mark Delivered when completed. Cancel only while BOOKED. Delivered stays in history.
          </p>
        </div>

        {loading ? (
          <div className="p-5 text-gray-600">Loading...</div>
        ) : rows.length === 0 ? (
          <div className="p-5 text-gray-600">No bookings yet.</div>
        ) : (
          rows.map((l) => (
            <div key={l.id} className="px-5 py-4 border-t">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">
                    {l.pickup_location} → {l.drop_location}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {l.material_type} • {l.weight} tons
                  </p>
                </div>

                <span
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                    l.status === "BOOKED"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-purple-100 text-purple-700"
                  }`}
                >
                  {l.status}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/transporter/marketplace/${l.id}`}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
                >
                  View
                </Link>

                {l.status === "BOOKED" && (
                  <>
                    <button
                      onClick={() => handleMarkDelivered(l.id)}
                      disabled={savingId === l.id}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-60"
                    >
                      {savingId === l.id ? "Saving..." : "Mark Delivered"}
                    </button>

                    <button
                      onClick={() => handleCancelBooking(l.id)}
                      disabled={savingId === l.id}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-60"
                    >
                      {savingId === l.id ? "Cancelling..." : "Cancel Booking"}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
