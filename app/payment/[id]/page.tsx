"use client";

import { useState, use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, CheckCircle2, ShieldCheck, Wallet } from "lucide-react";

// TypeScript ke liye Razorpay window object
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const parkingId = resolvedParams.id;

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingCode, setBookingCode] = useState("");
  const amount = 110; // Total Amount

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // 1. Backend se order ID generate karwao
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const order = await res.json();

      if (!order.id) throw new Error("Order creation failed");

      // 2. Razorpay Popup Options
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "ParkRent",
        description: "Parking Booking Payment",
        order_id: order.id,
        
        // 3. Jab payment success ho jaye tab ye function chalega
        handler: async function (response: any) {
          const { data: { user } } = await supabase.auth.getUser();
          const randomCode = `PR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

          // Database me booking save karo
          const { error } = await supabase.from("bookings").insert({
            booking_code: randomCode,
            parking_id: parkingId,
            duration_hours: 2,
            total_price: amount,
            user_id: user?.id,
          });

          if (!error) {
            setBookingCode(randomCode);
            setIsSuccess(true);
          } else {
            alert("Error saving booking to database.");
          }
          setIsProcessing(false);
        },
        prefill: {
          name: "Test User",
          email: "test@example.com",
        },
        theme: {
          color: "#16C784",
        },
      };

      // Popup open karo
      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        alert("Payment Failed! Reason: " + response.error.description);
        setIsProcessing(false);
      });
      
      rzp.open();

    } catch (error) {
      console.error(error);
      alert("Something went wrong initializing payment.");
      setIsProcessing(false);
    }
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
          <h2 className="mt-1 text-4xl font-extrabold text-[#0B1220]">₹{amount}</h2>
        </div>

        <div className="mt-8 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Payment Method</h3>
          
          <div className="flex items-center justify-between rounded-xl border-2 border-[#16C784] bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Wallet className="text-[#16C784]" />
              <div>
                <p className="text-sm font-bold">UPI / Cards / NetBanking</p>
                <p className="text-xs text-slate-500">Pay securely via Razorpay</p>
              </div>
            </div>
          </div>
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
              `Pay ₹${amount}`
            )}
          </button>
        </div>
      </div>
    </main>
  );
}