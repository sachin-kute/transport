"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function TransporterProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    const run = async () => {
      setError("");
      setMsg("");
      setLoading(true);

      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData?.session;

      if (!session) {
        router.push("/login");
        return;
      }

      const userId = session.user.id;

      const { data: profile, error: profErr } = await supabase
        .from("profiles")
        .select("id, role, full_name, phone, business_name, city")
        .eq("id", userId)
        .maybeSingle();

      if (profErr) {
        setLoading(false);
        setError(profErr.message);
        return;
      }

      // ✅ Show existing values (not placeholder)
      setBusinessName(profile?.business_name ?? "");
      setFullName(profile?.full_name ?? "");
      setPhone(profile?.phone ?? "");
      setCity(profile?.city ?? ""); // ✅ correct mapping

      setLoading(false);
    };

    run();
  }, [router]);

  const handleSave = async () => {
    setError("");
    setMsg("");
    setSaving(true);

    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData?.session;

    if (!session) {
      setSaving(false);
      router.push("/login");
      return;
    }

    const userId = session.user.id;

    const { error: updErr } = await supabase
      .from("profiles")
      .update({
        business_name: businessName.trim() || null,
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        city: city.trim() || null,
      })
      .eq("id", userId);

    setSaving(false);

    if (updErr) {
      setError(updErr.message);
      return;
    }

    setMsg("✅ Profile updated successfully!");
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500">Manage your transporter details</p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {loading && (
        <div className="mt-6 bg-white p-5 rounded-xl shadow text-gray-700">
          Loading...
        </div>
      )}

      {error && (
        <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-xl">
          {error}
        </div>
      )}

      {msg && (
        <div className="mt-6 bg-green-50 text-green-700 p-4 rounded-xl">
          {msg}
        </div>
      )}

      {!loading && (
        <div className="mt-6 bg-white rounded-xl shadow p-6">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Business Name
              </label>
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. Kute transport"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Full Name
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. Sachin"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Phone
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. 9975185315"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                City
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. Pune"
              />
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-5">
            Note: This updates only your own profile row in Supabase.
          </p>
        </div>
      )}
    </div>
  );
}
