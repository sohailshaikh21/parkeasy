"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, MapPin, CalendarDays, Clock3, CarFront, CheckCircle2, ShieldCheck, Plus } from "lucide-react";

export default function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const parkingId = resolvedParams.id;

  const [parking, setParking] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState(2);
  
  // Time state (Default aaj se 1 ghanta baad ka time set kiya hai)
  const [startTime, setStartTime] = useState(() => {
    const now = new Date();
    now.setHours(now.getHours() + 1); 
    return now.toISOString().slice(0, 16);
  });

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Parking details fetch karo
        const { data: parkingData, error: parkingError } = await supabase
          .from("parkings")
          .select("*")
          .eq("id", parkingId)
          .single();
          
        if (parkingError) throw parkingError;
        setParking(parkingData);

        // 2. User ki saved vehicles fetch karo
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: vehiclesData } = await supabase
            .from("vehicles")
            .select("*")
            .eq("user_id", user.id);
            
          setVehicles(vehiclesData || []);
          if (vehiclesData && vehiclesData.length > 0) {
            setSelectedVehicle(vehiclesData[0].id); // Default pehli gaadi select karo
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }
    
    if (parkingId) {
      fetchData();
    }
  }, [parkingId]);

  if (loading || !parking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="size-10 animate-spin rounded-full border-4 border-[#16C784] border-t-transparent"></div>
      </div>
    );
  }

  // ASLI PRICE CALCULATION (Database wale rate ke hisaab se)
  const pricePerHour = parking.price_per_hour_paise / 100;
  const basePrice = pricePerHour * duration;
  const platformFee = 10;
  const totalPrice = basePrice + platformFee;

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28 text-[#0B1220]">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center px-5">
          <Link href={`/detail/${parking.id}`} className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-[17px] font-bold">Confirm Booking</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[800px] px-5 pt-6">
        
        {/* Selected Parking Summary */}
        <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="h-16 w-16 overflow-hidden rounded-xl bg-slate-200">
            <img src={parking.cover_image_url} alt={parking.name} className="h-full w-full object-cover" />
          </div>
          <div>
            <h2 className="text-[16px] font-bold">{parking.name}</h2>
            <p className="flex items-center gap-1 text-xs text-slate-500 mt-1">
              <MapPin size={12} className="text-[#16C784]" /> {parking.area_label}
            </p>
          </div>
        </div>

        {/* Date & Time Selection */}
        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Time Details</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><CalendarDays size={14} /> Arriving</p>
              <input 
                type="datetime-local" 
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-2 w-full bg-transparent text-sm font-bold outline-none cursor-pointer" 
              />
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Clock3 size={14} /> Duration</p>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-2 w-full bg-transparent text-sm font-bold outline-none cursor-pointer">
                <option value={1}>1 hour</option>
                <option value={2}>2 hours</option>
                <option value={4}>4 hours</option>
                <option value={8}>8 hours</option>
              </select>
            </div>
          </div>
        </div>

        {/* Vehicle Selection */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Select Vehicle</h3>
            <Link href="/profile" className="text-xs font-bold text-[#16C784] hover:underline flex items-center gap-1"><Plus size={14} /> Add New</Link>
          </div>
          
          <div className="mt-3 space-y-3">
            {vehicles.length === 0 ? (
              <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-center">
                <p className="text-sm font-bold text-red-600">No vehicles found!</p>
                <Link href="/profile" className="mt-2 inline-block rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white">Add Vehicle Now</Link>
              </div>
            ) : (
              vehicles.map((v) => (
                <label key={v.id} className={`flex cursor-pointer items-center justify-between rounded-xl border-2 p-4 shadow-sm transition ${selectedVehicle === v.id ? 'border-[#16C784] bg-[#f0fdf4]' : 'border-slate-100 bg-white hover:border-[#16C784]/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`grid size-10 place-items-center rounded-full ${selectedVehicle === v.id ? 'bg-[#16C784]/20 text-[#0b754b]' : 'bg-slate-100 text-slate-500'}`}>
                      <CarFront size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold uppercase">{v.plate_number}</p>
                      <p className="text-xs text-slate-500 capitalize">{v.vehicle_type}</p>
                    </div>
                  </div>
                  <input type="radio" name="vehicle" value={v.id} checked={selectedVehicle === v.id} onChange={() => setSelectedVehicle(v.id)} className="size-4 accent-[#16C784]" />
                </label>
              ))
            )}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800">Price Details</h3>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Base price ({duration} hours × ₹{pricePerHour})</span>
              <span className="font-semibold text-slate-800">₹{basePrice}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Platform fee</span>
              <span className="font-semibold text-slate-800">₹{platformFee}</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-lg">
              <span>Total Amount</span>
              <span className="text-[#16C784]">₹{totalPrice}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
           <ShieldCheck size={16} className="text-[#16C784]" /> 100% Secure Booking
        </div>

      </div>

      {/* Sticky Bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/95 p-4 backdrop-blur-xl pb-[max(env(safe-area-inset-bottom),16px)]">
        <div className="mx-auto flex max-w-[800px] items-center justify-between">
          <div>
            <p className="text-xl font-extrabold">₹{totalPrice}</p>
            <p className="text-[10px] text-slate-500 font-semibold uppercase">Total incl. taxes</p>
          </div>
          
          {/* URL me Amount aur StartTime pass kar rahe hain */}
          <Link 
            href={`/payment/${parking.id}?vehicle=${selectedVehicle}&duration=${duration}&amount=${totalPrice}&startTime=${startTime}`} 
            className={`flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold shadow-lg transition ${vehicles.length === 0 ? 'bg-slate-300 text-slate-500 cursor-not-allowed pointer-events-none' : 'bg-[#16C784] text-[#062b1d] hover:bg-[#0fbb78]'}`}
          >
            Proceed to Pay
          </Link>
        </div>
      </div>
    </main>
  );
}