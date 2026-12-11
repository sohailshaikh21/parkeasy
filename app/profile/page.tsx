"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, CarFront, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner"; // <-- Import kiya

export default function ProfilePage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [plate, setPlate] = useState("");
  const [type, setType] = useState("car");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchVehicles();
  }, []);

  async function fetchVehicles() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("vehicles")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    
    setVehicles(data || []);
    setLoading(false);
  }

  async function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault();
    setIsAdding(true);
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("vehicles").insert({
      user_id: user.id,
      plate_number: plate.toUpperCase(),
      vehicle_type: type
    });

    if (!error) {
      setPlate("");
      fetchVehicles();
      toast.success("Vehicle added successfully!"); // <-- Toast
    } else {
      toast.error("Error adding vehicle!"); // <-- Toast
    }
    setIsAdding(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this vehicle?")) return;
    await supabase.from("vehicles").delete().eq("id", id);
    fetchVehicles();
    toast.success("Vehicle deleted."); // <-- Toast
  }

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center px-5">
          <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-[17px] font-bold">My Vehicles</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[800px] px-5 pt-6">
        <form onSubmit={handleAddVehicle} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold mb-4">Add New Vehicle</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Plate Number</label>
              <input required value={plate} onChange={(e) => setPlate(e.target.value)} type="text" placeholder="e.g. KA 01 AB 1234" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono uppercase outline-none focus:border-[#16C784]" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Vehicle Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#16C784]">
                <option value="car">Car</option>
                <option value="bike">Bike</option>
                <option value="suv">SUV</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={isAdding} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1220] py-3 text-sm font-bold text-white transition hover:bg-slate-800">
            <Plus size={18} /> Add Vehicle
          </button>
        </form>

        <div className="mt-8 space-y-3">
          {vehicles.length === 0 ? (
            <p className="text-center text-sm text-slate-500">No vehicles added yet.</p>
          ) : (
            vehicles.map((v) => (
              <div key={v.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-full bg-[#16C784]/10 text-[#16C784]">
                    <CarFront size={20} />
                  </div>
                  <div>
                    <p className="font-bold uppercase">{v.plate_number}</p>
                    <p className="text-xs text-slate-500 capitalize">{v.vehicle_type}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(v.id)} className="grid size-8 place-items-center rounded-full hover:bg-red-50 text-red-500 transition">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}