"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Search, CarFront, CheckCircle, LogOut, ShieldCheck } from "lucide-react";

export default function StaffScannerPage() {
  const [code, setCode] = useState("");
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setBooking(null);

    const { data, error } = await supabase
      .from("bookings")
      .select(`*, parkings (name)`)
      .eq("booking_code", code.toUpperCase())
      .single();

    if (error || !data) {
      setMessage("❌ Invalid Booking Code!");
    } else {
      setBooking(data);
    }
    setLoading(false);
  }

  async function handleStatusUpdate(newStatus: string) {
    if (!booking) return;
    setLoading(true);

    const { error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", booking.id);

    if (error) {
      setMessage("❌ Error updating status. Check DB permissions.");
    } else {
      setMessage(`✅ Booking successfully marked as ${newStatus.toUpperCase()}!`);
      setBooking({ ...booking, status: newStatus });
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#0B1220] p-5 flex flex-col items-center pt-20 text-white">
      <div className="w-full max-w-md">
        
        <div className="text-center mb-8">
          <ShieldCheck size={48} className="mx-auto text-[#16C784] mb-3" />
          <h1 className="text-2xl font-extrabold">Staff Gate Scanner</h1>
          <p className="text-slate-400 text-sm mt-1">Scan or enter Booking Code to verify</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input 
            type="text" 
            placeholder="e.g. PR-ABCD12" 
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-4 py-3 text-lg font-mono font-bold uppercase outline-none focus:border-[#16C784] text-white"
          />
          <button type="submit" disabled={loading} className="bg-[#16C784] text-[#062b1d] px-6 rounded-xl font-bold hover:bg-[#0fbb78]">
            {loading ? "..." : <Search size={24} />}
          </button>
        </form>

        {message && (
          <div className="mt-4 p-3 rounded-xl bg-slate-800 text-center text-sm font-bold">
            {message}
          </div>
        )}

        {booking && (
          <div className="mt-8 rounded-2xl bg-white text-[#0B1220] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <h2 className="text-lg font-bold">{booking.parkings?.name}</h2>
                <p className="text-sm text-slate-500 font-mono">{booking.booking_code}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                booking.status === 'confirmed' ? 'bg-yellow-100 text-yellow-700' :
                booking.status === 'active' ? 'bg-green-100 text-green-700' : 
                'bg-slate-100 text-slate-700'
              }`}>
                {booking.status.toUpperCase()}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className="size-12 rounded-xl bg-slate-100 flex items-center justify-center">
                <CarFront size={24} className="text-slate-600" />
              </div>
              <div>
                <p className="font-bold">{booking.vehicle_number}</p>
                <p className="text-xs text-slate-500">{booking.duration_hours} hrs duration</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => handleStatusUpdate('active')}
                disabled={booking.status !== 'confirmed' || loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#16C784] py-3 text-sm font-bold text-[#062b1d] disabled:opacity-50 hover:bg-[#0fbb78]"
              >
                <CheckCircle size={18} /> Allow Entry
              </button>
              
              <button 
                onClick={() => handleStatusUpdate('completed')}
                disabled={booking.status !== 'active' || loading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-bold text-white disabled:opacity-50 hover:bg-red-600"
              >
                <LogOut size={18} /> Exit Vehicle
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}