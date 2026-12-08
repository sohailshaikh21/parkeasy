"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, CarFront, IndianRupee, Ticket, PlusCircle } from "lucide-react";

export default function HostDashboardPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState(0);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          window.location.href = "/login";
          return;
        }

        // 1. Host ki saari parkings fetch karo
        const { data: myListings, error: listingError } = await supabase
          .from("parkings")
          .select("*")
          .eq("host_id", user.id);

        if (listingError) throw listingError;
        setListings(myListings || []);

        // 2. Agar listings hain, toh unki bookings fetch karo
        if (myListings && myListings.length > 0) {
          const listingIds = myListings.map((l) => l.id);
          
          const { data: myBookings, error: bookingError } = await supabase
            .from("bookings")
            .select(`
              *,
              parkings (name)
            `)
            .in("parking_id", listingIds)
            .order("created_at", { ascending: false });

          if (bookingError) throw bookingError;
          setBookings(myBookings || []);

          // 3. Total Earnings calculate karo
          const total = myBookings.reduce((sum, booking) => sum + booking.total_price, 0);
          setEarnings(total);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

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
        
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <IndianRupee size={16} className="text-[#16C784]" />
              <span className="text-xs font-semibold uppercase">Earnings</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#0B1220]">₹{earnings}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <Ticket size={16} className="text-[#16C784]" />
              <span className="text-xs font-semibold uppercase">Bookings</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#0B1220]">{bookings.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 text-slate-500">
              <CarFront size={16} className="text-[#16C784]" />
              <span className="text-xs font-semibold uppercase">Listings</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#0B1220]">{listings.length}</p>
          </div>
        </div>

        {/* Recent Bookings List */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-[#0B1220]">Recent Bookings</h2>
          {bookings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No bookings yet for your properties.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {bookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div>
                    <p className="font-bold text-[#0B1220]">{booking.parkings?.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{booking.duration_hours} hours • {booking.vehicle_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#16C784]">₹{booking.total_price}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">{booking.booking_code}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Properties List */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-[#0B1220]">My Properties</h2>
          {listings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">You haven't listed any parking yet.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {listings.map((listing) => (
                <div key={listing.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                  <img src={listing.cover_image_url} alt="cover" className="size-14 rounded-lg object-cover bg-slate-200" />
                  <div>
                    {/* STATUS BADGE YAHAN ADD KIYA HAI */}
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-[#0B1220] text-sm">{listing.name}</p>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        listing.status === 'approved' ? 'bg-green-100 text-green-700' : 
                        listing.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {listing.status || 'pending'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{listing.area_label}</p>
                    <p className="text-[10px] font-bold text-[#16C784] mt-1">₹{listing.price_per_hour_paise / 100}/hr</p>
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