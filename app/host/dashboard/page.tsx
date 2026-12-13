"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, CarFront, IndianRupee, Ticket, PlusCircle, Wallet, Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function HostDashboardPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [availableBalance, setAvailableBalance] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data: myListings } = await supabase.from("parkings").select("*").eq("host_id", user.id);
      setListings(myListings || []);

      if (myListings && myListings.length > 0) {
        const listingIds = myListings.map((l) => l.id);
        
        const { data: myBookings } = await supabase.from("bookings").select(`*, parkings (name)`).in("parking_id", listingIds).order("created_at", { ascending: true });
        setBookings(myBookings || []);
        
        const total = myBookings?.reduce((sum, booking) => sum + booking.total_price, 0) || 0;
        setTotalEarnings(total);

        const { data: myPayouts } = await supabase.from("payouts").select("*").eq("host_id", user.id);
        setPayouts(myPayouts || []);

        const withdrawn = myPayouts?.reduce((sum, p) => sum + (p.amount_paise / 100), 0) || 0;
        setAvailableBalance(total - withdrawn);

        const last7Days = [...Array(7)].map((_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return { date: d.toLocaleDateString('en-US', { weekday: 'short' }), fullDate: d.toDateString(), earnings: 0 };
        });

        myBookings?.forEach(booking => {
          const dayData = last7Days.find(d => d.fullDate === new Date(booking.created_at).toDateString());
          if (dayData) dayData.earnings += booking.total_price;
        });

        setChartData(last7Days);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleWithdraw() {
    if (availableBalance < 100) {
      toast.error("Minimum withdrawal amount is ₹100.");
      return;
    }

    setIsWithdrawing(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("payouts").insert({ host_id: user?.id, amount_paise: availableBalance * 100 });

    if (error) {
      toast.error("Error requesting payout.");
    } else {
      toast.success("Withdrawal request sent! Admin will process it soon.");
      fetchDashboardData();
    }
    setIsWithdrawing(false);
  }

  // NAYA: Delete Function
  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this parking? This action cannot be undone.")) return;

    const { error } = await supabase.from("parkings").delete().eq("id", id);

    if (error) {
      toast.error("Error deleting parking. It might have active bookings.");
    } else {
      toast.success("Parking deleted successfully!");
      fetchDashboardData(); // Refresh list
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="size-10 animate-spin rounded-full border-4 border-[#16C784] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center justify-between px-5">
          <div className="flex items-center">
            <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-[17px] font-bold">Host Dashboard</h1>
          </div>
          <Link href="/host/list" className="flex items-center gap-1 rounded-lg bg-[#0B1220] px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 transition">
            <PlusCircle size={14} /> Add New
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[800px] px-5 pt-6">
        
        {/* Earnings Card */}
        <div className="rounded-3xl bg-[#0B1220] p-6 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-sm font-semibold text-slate-400">Available Balance</p>
            <h2 className="text-4xl font-extrabold mt-1">₹{availableBalance.toFixed(0)}</h2>
            
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-slate-400">Total Earnings: ₹{totalEarnings}</p>
              <button onClick={handleWithdraw} disabled={isWithdrawing || availableBalance < 100} className="flex items-center gap-2 rounded-xl bg-[#16C784] px-6 py-2.5 text-sm font-bold text-[#062b1d] shadow-lg transition hover:bg-[#0fbb78] disabled:opacity-50">
                {isWithdrawing ? <Loader2 size={16} className="animate-spin"/> : <Wallet size={16} />} Withdraw
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <Ticket size={16} className="text-[#16C784]" />
              <span className="text-xs font-semibold uppercase">Bookings</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#0B1220]">{bookings.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <CarFront size={16} className="text-[#16C784]" />
              <span className="text-xs font-semibold uppercase">Listings</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#0B1220]">{listings.length}</p>
          </div>
        </div>

        {/* My Properties with Edit/Delete */}
        <div className="mt-6">
          <h2 className="text-lg font-bold text-[#0B1220] mb-4">My Properties</h2>
          {listings.length === 0 ? (
            <p className="text-sm text-slate-500">No parking listed yet.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {listings.map((listing) => (
                <div key={listing.id} className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <img src={listing.cover_image_url || "https://images.unsplash.com/photo-1590674899484-d5640e854abe"} alt="cover" className="size-14 rounded-lg object-cover bg-slate-200" />
                    <div>
                      <p className="font-bold text-[#0B1220] text-sm">{listing.name}</p>
                      <p className="text-xs text-slate-500">{listing.area_label}</p>
                      <p className="text-[10px] font-bold text-[#16C784] mt-0.5">₹{listing.price_per_hour_paise / 100}/hr</p>
                    </div>
                  </div>
                  
                  {/* NAYA: Action Buttons */}
                  <div className="flex gap-2 mt-2 pt-3 border-t border-slate-100">
                    <Link 
                      href={`/host/edit/${listing.id}`} 
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-100 py-2 text-xs font-bold text-[#0B1220] transition hover:bg-slate-200"
                    >
                      <Pencil size={14} /> Edit
                    </Link>
                    <button 
                      onClick={() => handleDelete(listing.id)}
                      className="flex items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-red-600 transition hover:bg-red-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}