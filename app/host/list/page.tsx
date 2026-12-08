"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, UploadCloud, MapPin, IndianRupee, CarFront } from "lucide-react";
import Link from "next/link";

export default function HostListPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Form ki state
  const [name, setName] = useState("");
  const [areaLabel, setAreaLabel] = useState("");
  const [price, setPrice] = useState("");
  const [slots, setSlots] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Current user nikaalo
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("Please login first!");
        router.push("/login");
        return;
      }

      // 2. Database me parking save karo
      const { error } = await supabase.from("parkings").insert({
        name: name,
        area_label: areaLabel,
        price_per_hour_paise: parseInt(price) * 100, // Rupees to Paise
        available_slots: parseInt(slots),
        cover_image_url: imageUrl || "https://images.unsplash.com/photo-1590674899484-d5640e854abe",
        host_id: user.id,
        rating: 5.0 // Default rating for new parking
      });

      if (error) throw error;

      alert("Parking listed successfully!");
      router.push("/"); // Home page par wapas bhejo
      
    } catch (error: any) {
      console.error(error);
      alert("Error listing parking: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 flex h-[70px] items-center border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl">
        <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-[17px] font-bold">List Your Parking</h1>
      </header>

      <div className="mx-auto max-w-[600px] px-5 pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Image Upload (URL Input for now) */}
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500">
              <UploadCloud size={24} />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">Add Photo URL</p>
            <p className="text-xs text-slate-400 mb-3">Paste a link from Unsplash or Google</p>
            <input 
              type="url" 
              placeholder="https://..." 
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#16C784]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Parking Name</label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
              <CarFront size={18} className="text-slate-400" />
              <input required value={name} onChange={(e) => setName(e.target.value)} type="text" placeholder="e.g. My Garage" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Area / Locality</label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
              <MapPin size={18} className="text-slate-400" />
              <input required value={areaLabel} onChange={(e) => setAreaLabel(e.target.value)} type="text" placeholder="e.g. Indiranagar, Bengaluru" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Price (₹ / hour)</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
                <IndianRupee size={18} className="text-slate-400" />
                <input required value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="10" placeholder="40" className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Total Slots</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
                <CarFront size={18} className="text-slate-400" />
                <input required value={slots} onChange={(e) => setSlots(e.target.value)} type="number" min="1" placeholder="5" className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16C784] py-4 text-sm font-bold text-[#062b1d] shadow-lg transition hover:bg-[#0fbb78] disabled:opacity-70"
          >
            {loading ? "Publishing..." : "Publish Parking"}
          </button>
        </form>
      </div>
    </main>
  );
}