"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function CompanyCreateLoadPage() {
  const router = useRouter();

  const [session, setSession] = useState(null);

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [materialType, setMaterialType] = useState("");
  const [weight, setWeight] = useState("");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // 1) Ensure user is logged in
  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      const s = data?.session;

      if (!s) {
        router.push("/login");
        return;
      }
      setSession(s);
    };

    loadSession();
  }, [router]);

  const handleCreate = async () => {
    setError("");
    setMsg("");

    if (!pickup || !drop || !materialType || !weight) {
      setError("Please fill all fields.");
      return;
    }

    const parsedWeight = Number(weight);
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setError("Weight must be a valid number.");
      return;
    }

    setLoading(true);

    const companyId = session.user.id;

    const { error: insertError } = await supabase.from("loads").insert({
      company_id: companyId,
      pickup_location: pickup,
      drop_location: drop,
      material_type: materialType,
      weight: parsedWeight,
      status: "OPEN",
    });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setMsg("✅ Load created successfully!");
    setPickup("");
    setDrop("");
    setMaterialType("");
    setWeight("");

    // (Optional) go to loads list page if you have it
    // router.push("/company/loads");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900">Create Load</h1>
        <p className="text-gray-500 mt-1">
          Company will post a new load request for transporters.
        </p>

        {error && (
          <div className="mt-4 p-3 rounded bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {msg && (
          <div className="mt-4 p-3 rounded bg-green-50 text-green-700 text-sm">
            {msg}
          </div>
        )}

        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Pickup Location
            </label>
            <input
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="e.g. Pune"
              className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Drop Location
            </label>
            <input
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              placeholder="e.g. Mumbai"
              className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Material Type
            </label>
            <input
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value)}
              placeholder="e.g. Steel, Cement, FMCG"
              className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Weight (tons)
            </label>
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g. 12"
              className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          <button
            onClick={handleCreate}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? "Saving..." : "Create Load"}
          </button>
        </div>
      </div>
    </div>
  );
}
