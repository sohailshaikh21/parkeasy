"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CheckCircle, XCircle, ShieldAlert } from "lucide-react";

export default function AdminPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingListings();
  }, []);

  async function fetchPendingListings() {
    const { data, error } = await supabase
      .from("parkings")
      .select("*")
      .eq("status", "pending");
    
    if (!error && data) setListings(data);
    setLoading(false);
  }

  async function handleAction(id: string, newStatus: "approved" | "rejected") {
    // Yahan humne .select() add kiya hai taaki confirmation mile ki update hua ya nahi
    const { data, error } = await supabase
      .from("parkings")
      .update({ status: newStatus })
      .eq("id", id)
      .select();

    if (error) {
      alert("Database Error: " + error.message);
    } else if (data && data.length === 0) {
      alert("Update fail ho gaya! Shayad RLS policy ki permission nahi hai.");
    } else {
      alert(`Parking ${newStatus} ho gayi!`);
      fetchPendingListings(); // Refresh list
    }
  }

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-5">
      <div className="mx-auto max-w-[800px]">
        <div className="flex items-center gap-2 mb-8">
          <ShieldAlert className="text-red-500" size={28} />
          <h1 className="text-2xl font-extrabold">Admin Approvals</h1>
        </div>

        {listings.length === 0 ? (
          <p className="text-slate-500 text-center py-10">No pending listings found. (Sab clear hai!)</p>
        ) : (
          <div className="space-y-4">
            {listings.map((listing) => (
              <div key={listing.id} className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <div className="flex items-center gap-4">
                  <img src={listing.cover_image_url} alt="cover" className="size-16 rounded-xl object-cover bg-slate-200" />
                  <div>
                    <h3 className="font-bold text-lg">{listing.name}</h3>
                    <p className="text-sm text-slate-500">{listing.area_label}</p>
                    <p className="text-xs text-[#16C784] font-bold mt-1">₹{listing.price_per_hour_paise / 100}/hr</p>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={() => handleAction(listing.id, 'rejected')} className="flex-1 sm:flex-none flex items-center justify-center gap-1 rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100 transition">
                    <XCircle size={16} /> Reject
                  </button>
                  <button onClick={() => handleAction(listing.id, 'approved')} className="flex-1 sm:flex-none flex items-center justify-center gap-1 rounded-lg bg-[#16C784] px-4 py-2 text-sm font-bold text-white hover:bg-[#0fbb78] transition">
                    <CheckCircle size={16} /> Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}