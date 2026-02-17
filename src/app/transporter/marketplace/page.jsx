"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";

export default function TransporterMarketplacePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [loads, setLoads] = useState([]);

  // Filters
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [material, setMaterial] = useState("");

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

      const { data, error } = await supabase
        .from("loads")
        .select(
          "id, pickup_location, drop_location, material_type, weight, status, created_at"
        )
        .eq("status", "OPEN")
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

  const filteredLoads = useMemo(() => {
    const p = pickup.trim().toLowerCase();
    const d = drop.trim().toLowerCase();
    const m = material.trim().toLowerCase();

    return (loads || []).filter((l) => {
      const lp = (l.pickup_location || "").toLowerCase();
      const ld = (l.drop_location || "").toLowerCase();
      const lm = (l.material_type || "").toLowerCase();

      if (p && !lp.includes(p)) return false;
      if (d && !ld.includes(d)) return false;
      if (m && !lm.includes(m)) return false;
      return true;
    });
  }, [loads, pickup, drop, material]);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marketplace</h1>
          <p className="text-gray-500">Browse and accept available OPEN loads</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setPickup("");
              setDrop("");
              setMaterial("");
            }}
          >
            Clear Filters
          </Button>
          <Link href="/transporter/bookings">
            <Button variant="primary">My Bookings</Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-xl border border-red-100">
          {error}
        </div>
      )}

      {/* Filters */}
      <Card className="mt-6">
        <CardHeader
          title="Search Filters"
          subtitle="Filter loads by pickup, drop, or material"
        />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Pickup
              </label>
              <input
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="e.g. Pune"
                className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Drop</label>
              <input
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                placeholder="e.g. Mumbai"
                className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Material
              </label>
              <input
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="e.g. Steel / Cement"
                className="mt-1 w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Table */}
      <Card className="mt-6 overflow-hidden">
        <CardHeader
          title="Available Loads"
          subtitle={
            loading
              ? "Loading…"
              : `Showing ${filteredLoads.length} of ${loads.length} OPEN loads`
          }
        />

        {loading ? (
          <div className="p-5 text-gray-600">Loading...</div>
        ) : filteredLoads.length === 0 ? (
          <div className="p-6 text-gray-600">
            No loads matched your filters.
            <div className="mt-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setPickup("");
                  setDrop("");
                  setMaterial("");
                }}
              >
                Reset Filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[800px]">
              <div className="grid grid-cols-12 gap-2 px-4 py-3 text-sm font-semibold text-gray-600 bg-gray-50">
                <div className="col-span-3">Pickup</div>
                <div className="col-span-3">Drop</div>
                <div className="col-span-2">Material</div>
                <div className="col-span-2">Weight</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1 text-right">Action</div>
              </div>

              {filteredLoads.map((l) => (
                <div
                  key={l.id}
                  className="grid grid-cols-12 gap-2 px-4 py-4 border-t items-center"
                >
                  <div className="col-span-3 font-medium text-gray-900">
                    {l.pickup_location}
                  </div>
                  <div className="col-span-3 font-medium text-gray-900">
                    {l.drop_location}
                  </div>
                  <div className="col-span-2 text-gray-700">
                    {l.material_type}
                  </div>
                  <div className="col-span-2 text-gray-700">
                    {l.weight} tons
                  </div>

                  <div className="col-span-1">
                    <Badge tone="green">OPEN</Badge>
                  </div>

                  <div className="col-span-1 flex justify-end">
                    <Link href={`/transporter/marketplace/${l.id}`}>
                      <Button variant="primary">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
