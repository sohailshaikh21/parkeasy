"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, MapPin, CalendarDays, Ticket, Clock, CheckCircle2, XCircle, Loader2, Star, X } from "lucide-react";
import { toast } from "sonner";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  
  const [reviewBooking, setReviewBooking] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("bookings")
        .select(`*, parkings (name, area_label, cover_image_url), reviews (id)`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(bookingId: string, parkingId: string, paymentId: string | null, amount: number) {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancellingId(bookingId);

    try {
      // 1. Agar Payment ID hai, toh Razorpay se Refund karwao
      if (paymentId) {
        const refundRes = await fetch("/api/refund", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payment_id: paymentId, amount: amount }),
        });

        if (!refundRes.ok) {
          throw new Error("Refund failed at Razorpay.");
        }
      }

      // 2. Booking status 'cancelled' karo
      await supabase.from("bookings").update({ status: 'cancelled' }).eq("id", bookingId);

      // 3. Parking ki slots wapas badhao
      const { data: pData } = await supabase.from("parkings").select("available_slots").eq("id", parkingId).single();
      if (pData) {
        await supabase.from("parkings").update({ available_slots: pData.available_slots + 1 }).eq("id", parkingId);
      }

      toast.success("Booking cancelled & Refund Initiated!");
      fetchBookings();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Error cancelling booking.");
    } finally {
      setCancellingId(null);
    }
  }

  async function submitReview() {
    if (!reviewBooking) return;
    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase.from("reviews").insert({
        booking_id: reviewBooking.id,
        parking_id: reviewBooking.parking_id,
        user_id: user?.id,
        rating: rating,
        comment: comment
      });

      if (error) throw error;

      toast.success("Thank you for your review!");
      setReviewBooking(null);
      setComment("");
      setRating(5);
      fetchBookings();
    } catch (error: any) {
      toast.error("Error submitting review: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="size-10 animate-spin rounded-full border-4 border-[#16C784] border-t-transparent"></div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    if (status === 'completed') return <span className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-md text-[10px] font-bold uppercase"><CheckCircle2 size={12}/> Completed</span>;
    if (status === 'cancelled') return <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-md text-[10px] font-bold uppercase"><XCircle size={12}/> Cancelled</span>;
    return <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-md text-[10px] font-bold uppercase"><Clock size={12}/> Confirmed</span>;
  };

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
            <Link href="/" className="mt-6 inline-block rounded-xl bg-[#16C784] px-6 py-2.5 text-sm font-bold text-[#062b1d]">Find Parking</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="relative h-24 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <Image src={booking.parkings?.cover_image_url || "https://images.unsplash.com/photo-1590674899484-d5640e854abe"} alt="Parking" fill className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-[#0B1220]">{booking.parkings?.name}</h3>
                      {getStatusBadge(booking.status)}
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={12} className="text-[#16C784]" /> {booking.parkings?.area_label}
                    </p>
                  </div>
                  
                  <div className="mt-3 flex items-end justify-between border-t border-slate-100 pt-3">
                    <div className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
                      <span className="flex items-center gap-1"><CalendarDays size={14} /> {booking.duration_hours} hrs • {booking.vehicle_number}</span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {booking.booking_code}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[#16C784] font-extrabold text-lg">₹{booking.total_price}</span>
                      
                      <div className="mt-2 flex flex-col gap-2">
                        {booking.status === 'confirmed' && (
                          <button onClick={() => handleCancel(booking.id, booking.parking_id, booking.payment_id, booking.total_price)} disabled={cancellingId === booking.id} className="flex w-full justify-center items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-[10px] font-bold text-red-600 hover:bg-red-100">
                            {cancellingId === booking.id ? <Loader2 size={12} className="animate-spin"/> : <XCircle size={12}/>} Cancel
                          </button>
                        )}
                        
                        {booking.status === 'completed' && booking.reviews?.length === 0 && (
                          <button onClick={() => setReviewBooking(booking)} className="flex w-full justify-center items-center gap-1 rounded-lg bg-yellow-50 px-3 py-1.5 text-[10px] font-bold text-yellow-700 hover:bg-yellow-100">
                            <Star size={12} fill="currentColor"/> Leave Review
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#0B1220]">Rate your experience</h3>
              <button onClick={() => setReviewBooking(null)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <p className="text-sm text-slate-500 mb-6">{reviewBooking.parkings?.name}</p>
            <div className="flex justify-center gap-2 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)} className="focus:outline-none">
                  <Star size={32} className={star <= rating ? "text-yellow-400 fill-yellow-400" : "text-slate-300"} />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Tell us what you liked or disliked..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#16C784] resize-none h-24 mb-4"
            ></textarea>
            <button 
              onClick={submitReview} 
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#16C784] py-3 text-sm font-bold text-[#062b1d] hover:bg-[#0fbb78] disabled:opacity-70"
            >
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}