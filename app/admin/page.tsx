"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { CheckCircle, XCircle, ShieldAlert, Loader2, Wallet, IndianRupee } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [listings, setListings] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'listings' | 'payouts'>('listings');

  const ADMIN_EMAIL = "tnmhard@gmail.com"; 

  useEffect(() => {
    async function checkAdminAndFetch() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || user.email !== ADMIN_EMAIL) {
          alert("Access Denied!");
          router.push("/");
          return;
        }
        setIsAdmin(true);
        fetchData();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    checkAdminAndFetch();
  }, [router]);

  async function fetchData() {
    // 1. Fetch pending listings
    const { data: lData } = await supabase.from("parkings").select("*").eq("status", "pending");
    setListings(lData || []);

    // 2. Fetch pending payouts
    const { data: pData } = await supabase.from("payouts").select("*").eq("status", "pending");
    setPayouts(pData || []);
  }

  async function handleListingAction(id: string, newStatus: "approved" | "rejected") {
    await supabase.from("parkings").update({ status: newStatus }).eq("id", id);
    alert(`Parking ${newStatus}!`);
    fetchData();
  }

  async function handlePayoutAction(id: string, newStatus: "completed" | "rejected") {
    await supabase.from("payouts").update({ status: newStatus }).eq("id", id);
    alert(`Payout marked as ${newStatus}!`);
    fetchData();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="animate-spin text-[#16C784]" size={40} />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-5">
      <div className="mx-auto max-w-[800px]">
        <div className="flex items-center gap-2 mb-6">
          <ShieldAlert className="text-red-500" size={28} />
          <h1 className="text-2xl font-extrabold text-[#0B1220]">Admin Dashboard</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-slate-200 p-1 rounded-xl w-fit">
          <button onClick={() => setActiveTab('listings')} className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'listings' ? 'bg-white shadow-sm text-[#0B1220]' : 'text-slate-500 hover:text-slate-700'}`}>
            Approvals ({listings.length})
          </button>
          <button onClick={() => setActiveTab('payouts')} className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'payouts' ? 'bg-white shadow-sm text-[#0B1220]' : 'text-slate-500 hover:text-slate-700'}`}>
            Payouts ({payouts.length})
          </button>
        </div>

        {/* Listings Tab */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            {listings.length === 0 ? <p className="text-slate-500 py-10 text-center">No pending listings.</p> : listings.map((listing) => (
              <div key={listing.id} className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <div className="flex items-center gap-4 w-full">
                  <img src={listing.cover_image_url || "https://images.unsplash.com/photo-1590674899484-d5640e854abe"} alt="cover" className="size-16 rounded-xl object-cover" />
                  <div>
                    <h3 className="font-bold text-lg">{listing.name}</h3>
                    <p className="text-sm text-slate-500">{listing.area_label}</p>
                    <p className="text-xs text-[#16C784] font-bold mt-1">₹{listing.price_per_hour_paise / 100}/hr</p>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={() => handleListingAction(listing.id, 'rejected')} className="flex-1 sm:flex-none rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100">Reject</button>
                  <button onClick={() => handleListingAction(listing.id, 'approved')} className="flex-1 sm:flex-none rounded-lg bg-[#16C784] px-4 py-2 text-sm font-bold text-white hover:bg-[#0fbb78]">Approve</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Payouts Tab */}
        {activeTab === 'payouts' && (
          <div className="space-y-4">
            {payouts.length === 0 ? <p className="text-slate-500 py-10 text-center">No pending payouts.</p> : payouts.map((payout) => (
              <div key={payout.id} className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <div className="flex items-center gap-4 w-full">
                  <div className="grid size-12 place-items-center rounded-full bg-green-50 text-[#16C784]">
                    <Wallet size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-1">
                      <IndianRupee size={16} /> {payout.amount_paise / 100}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-mono">Host ID: {payout.host_id.slice(0, 8)}...</p>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={() => handlePayoutAction(payout.id, 'rejected')} className="flex-1 sm:flex-none rounded-lg bg-red-50 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100">Reject</button>
                  <button onClick={() => handlePayoutAction(payout.id, 'completed')} className="flex-1 sm:flex-none rounded-lg bg-[#16C784] px-4 py-2 text-sm font-bold text-white hover:bg-[#0fbb78]">Mark as Paid</button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}