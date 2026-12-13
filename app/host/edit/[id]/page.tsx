"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, MapPin, IndianRupee, CarFront, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function EditParkingPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const parkingId = resolvedParams.id;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [name, setName] = useState("");
  const [areaLabel, setAreaLabel] = useState("");
  const [price, setPrice] = useState("");
  const [slots, setSlots] = useState("");

  useEffect(() => {
    async function fetchParking() {
      const { data, error } = await supabase
        .from("parkings")
        .select("*")
        .eq("id", parkingId)
        .single();

      if (error || !data) {
        toast.error("Parking not found!");
        router.push("/host/dashboard");
        return;
      }

      setName(data.name);
      setAreaLabel(data.area_label);
      setPrice((data.price_per_hour_paise / 100).toString());
      setSlots(data.available_slots.toString());
      setLoading(false);
    }
    fetchParking();
  }, [parkingId, router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from("parkings")
        .update({
          name: name,
          area_label: areaLabel,
          price_per_hour_paise: parseInt(price) * 100,
          available_slots: parseInt(slots),
        })
        .eq("id", parkingId);

      if (error) throw error;

      toast.success("Parking updated successfully!");
      router.push("/host/dashboard");
    } catch (error: any) {
      toast.error("Error updating parking: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="animate-spin text-[#16C784]" size={40} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 flex h-[70px] items-center border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl">
        <Link href="/host/dashboard" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-[17px] font-bold">Edit Parking</h1>
      </header>

      <div className="mx-auto max-w-[600px] px-5 pt-6">
        <form onSubmit={handleUpdate} className="space-y-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Parking Name</label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
              <CarFront size={18} className="text-slate-400" />
              <input required value={name} onChange={(e) => setName(e.target.value)} type="text" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Area / Locality</label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
              <MapPin size={18} className="text-slate-400" />
              <input required value={areaLabel} onChange={(e) => setAreaLabel(e.target.value)} type="text" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Price (₹ / hour)</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
                <IndianRupee size={18} className="text-slate-400" />
                <input required value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="10" className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Total Slots</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
                <CarFront size={18} className="text-slate-400" />
                <input required value={slots} onChange={(e) => setSlots(e.target.value)} type="number" min="1" className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1220] py-4 text-sm font-bold text-white shadow-lg transition hover:bg-slate-800 disabled:opacity-70"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}