"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, CarFront, IndianRupee, Ticket, PlusCircle, Wallet, Loader2 } from "lucide-react";
import { toast } from "sonner"; // <-- Import kiya

export default function HostDashboardPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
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
        const { data: myBookings } = await supabase.from("bookings").select(`*, parkings (name)`).in("parking_id", listingIds).order("created_at", { ascending: false });
        
        setBookings(myBookings || []);
        
        const total = myBookings?.reduce((sum, booking) => sum + booking.total_price, 0) || 0;
        setTotalEarnings(total);

        const { data: myPayouts } = await supabase.from("payouts").select("*").eq("host_id", user.id).order("created_at", { ascending: false });
        setPayouts(myPayouts || []);

        const withdrawn = myPayouts?.reduce((sum, p) => sum + (p.amount_paise / 100), 0) || 0;
        setAvailableBalance(total - withdrawn);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleWithdraw() {
    if (availableBalance < 100) {
      toast.error("Minimum withdrawal amount is ₹100."); // <-- Toast
      return;
    }

    setIsWithdrawing(true);
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("payouts").insert({
      host_id: user?.id,
      amount_paise: availableBalance * 100,
    });

    if (error) {
      toast.error("Error requesting payout."); // <-- Toast
    } else {
      toast.success("Withdrawal request sent! Admin will process it soon."); // <-- Toast
      fetchDashboardData();
    }
    setIsWithdrawing(false);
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
        <div className="rounded-3xl bg-[#0B1220] p-6 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-sm font-semibold text-slate-400">Available Balance</p>
            <h2 className="text-4xl font-extrabold mt-1">₹{availableBalance.toFixed(0)}</h2>
            
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-slate-400">Total Lifetime Earnings: ₹{totalEarnings}</p>
              
              <button 
                onClick={handleWithdraw}
                disabled={isWithdrawing || availableBalance < 100}
                className="flex items-center gap-2 rounded-xl bg-[#16C784] px-6 py-2.5 text-sm font-bold text-[#062b1d] shadow-lg transition hover:bg-[#0fbb78] disabled:opacity-50"
              >
                {isWithdrawing ? <Loader2 size={16} className="animate-spin"/> : <Wallet size={16} />}
                Withdraw
              </button>
            </div>
          </div>
        </div>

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

        <div className="mt-8">
          <h2 className="text-lg font-bold text-[#0B1220]">Recent Bookings</h2>
          {bookings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No bookings yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.slice(0, 5).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div>
                    <p className="font-bold text-[#0B1220]">{booking.parkings?.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{booking.duration_hours} hours • {booking.vehicle_number}</p>
                  </div>
                  <p className="font-bold text-[#16C784]">₹{booking.total_price}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-bold text-[#0B1220]">Withdrawal History</h2>
          {payouts.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No withdrawals yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {payouts.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div>
                    <p className="font-bold text-[#0B1220]">₹{p.amount_paise / 100}</p>
                    <p className="text-xs text-slate-500 mt-1">{new Date(p.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${p.status === 'completed' ? 'bg-green-100 text-green-700' : p.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}