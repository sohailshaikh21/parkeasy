"use client";

import { useState, use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase"; // Ye line zaroori hai
import { ArrowLeft, CheckCircle2, ShieldCheck, CreditCard, Wallet, Building2 } from "lucide-react";

export default function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const parkingId = resolvedParams.id;

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState(""); // Naya ID save karne ke liye

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // 1.5 second ka fake loading delay
    setTimeout(async () => {
      try {
        // Naya random booking code generate kar rahe hain
        const randomCode = `PR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        
        // Database me booking save kar rahe hain
        const { error } = await supabase.from("bookings").insert({
          booking_code: randomCode,
          parking_id: parkingId,
          duration_hours: 2, // Filhal mock 2 hours
          total_price: 110,  // Filhal mock 110
        });

        if (error) throw error;

        setBookingCode(randomCode);
        setIsSuccess(true);
      } catch (error) {
        console.error("Booking Error:", error);
        alert("Something went wrong! Please check console.");
      } finally {
        setIsProcessing(false);
      }
    }, 1500); 
  };

  if (isSuccess) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] p-5 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-[#16C784]/20 text-[#16C784]">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="mt-6 text-2xl font-extrabold text-[#0B1220]">Booking Confirmed!</h1>
        <p className="mt-2 text-sm text-slate-500">Your parking spot is reserved.</p>
        
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          {/* Ab QR me naya code jayega */}
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${bookingCode}`} alt="QR Code" className="mx-auto" />
          <p className="mt-4 text-sm font-bold tracking-widest text-slate-800">{bookingCode}</p>
        </div>

        <Link href="/" className="mt-8 rounded-xl bg-[#0B1220] px-8 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-slate-800">
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 flex h-[70px] items-center border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl">
        <Link href={`/booking/${parkingId}`} className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-[17px] font-bold">Payment</h1>
      </header>

      <div className="mx-auto max-w-[600px] px-5 pt-8">
        <div className="text-center">
          <p className="text-sm font-semibold text-slate-500">Amount to Pay</p>
          <h2 className="mt-1 text-4xl font-extrabold text-[#0B1220]">₹110</h2>
        </div>

        <div className="mt-8 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Choose Payment Method</h3>
          
          <label className="flex cursor-pointer items-center justify-between rounded-xl border-2 border-[#16C784] bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Wallet className="text-[#16C784]" />
              <div>
                <p className="text-sm font-bold">UPI</p>
                <p className="text-xs text-slate-500">GPay, PhonePe, Paytm</p>
              </div>
            </div>
            <input type="radio" name="payment" defaultChecked className="size-4 accent-[#16C784]" />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#16C784]">
            <div className="flex items-center gap-3">
              <CreditCard className="text-slate-400" />
              <div>
                <p className="text-sm font-bold">Credit / Debit Card</p>
                <p className="text-xs text-slate-500">Visa, Mastercard, RuPay</p>
              </div>
            </div>
            <input type="radio" name="payment" className="size-4 accent-[#16C784]" />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#16C784]">
            <div className="flex items-center gap-3">
              <Building2 className="text-slate-400" />
              <div>
                <p className="text-sm font-bold">Net Banking</p>
                <p className="text-xs text-slate-500">All major banks supported</p>
              </div>
            </div>
            <input type="radio" name="payment" className="size-4 accent-[#16C784]" />
          </label>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
           <ShieldCheck size={16} className="text-[#16C784]" /> 100% Secure Payment
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/95 p-4 backdrop-blur-xl pb-[max(env(safe-area-inset-bottom),16px)]">
        <div className="mx-auto max-w-[600px]">
          <button 
            onClick={handlePayment}
            disabled={isProcessing}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16C784] py-4 text-lg font-bold text-[#062b1d] shadow-lg transition hover:bg-[#0fbb78] disabled:opacity-70"
          >
            {isProcessing ? (
              <><span className="size-5 animate-spin rounded-full border-2 border-[#062b1d]/30 border-t-[#062b1d]"></span> Processing...</>
            ) : (
              "Pay ₹110"
            )}
          </button>
        </div>
      </div>
    </main>
  );
}