"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, MapPin, CalendarDays, Ticket } from "lucide-react";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      try {
        // Check karo user login hai ya nahi
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          // Agar login nahi hai, toh login page par bhej do
          window.location.href = "/login";
          return;
        }

        // Sirf usi user ki bookings fetch karo
        const { data, error } = await supabase
          .from("bookings")
          .select(`
            *,
            parkings (
              name,
              area_label,
              cover_image_url
            )
          `)
          .eq('user_id', user.id) // <-- Yahan filter laga hai
          .order('created_at', { ascending: false });

        if (error) throw error;
        setBookings(data || []);
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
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
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center px-5">
          <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-[17px] font-bold">My Bookings</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[800px] px-5 pt-6">
        {bookings.length === 0 ? (
          <div className="mt-10 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-slate-100 text-slate-400">
              <Ticket size={32} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-800">No bookings yet</h2>
            <p className="mt-1 text-sm text-slate-500">You haven't booked any parking spots.</p>
            <Link href="/" className="mt-6 inline-block rounded-xl bg-[#16C784] px-6 py-2.5 text-sm font-bold text-[#062b1d]">
              Find Parking
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="relative h-24 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <Image 
                    src={booking.parkings?.cover_image_url || "https://images.unsplash.com/photo-1590674899484-d5640e854abe"} 
                    alt={booking.parkings?.name || "Parking"} 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-[#0B1220]">{booking.parkings?.name || "Unknown Parking"}</h3>
                      <span className="rounded-full bg-[#e4fbef] px-2 py-1 text-[10px] font-bold uppercase text-[#0a7e4e]">
                        {booking.status}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={12} className="text-[#16C784]" /> {booking.parkings?.area_label}
                    </p>
                  </div>
                  
                  <div className="mt-3 flex items-end justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                      <span className="flex items-center gap-1"><CalendarDays size={14} /> {booking.duration_hours} hrs</span>
                      <span className="text-[#16C784] font-bold text-sm">₹{booking.total_price}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{booking.booking_code}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}