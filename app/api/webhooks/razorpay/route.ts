import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

    // 1. Signature Verify karo
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      console.error("Invalid Signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(body);

    // 2. Agar payment successful hai
    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const notes = payment.notes;

      // Admin client banao (RLS bypass ke liye)
      const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );

      // Check karo ki booking pehle se save toh nahi hai (Frontend ne save kar diya ho toh duplicate na ho)
      const { data: existing } = await supabaseAdmin
        .from("bookings")
        .select("id")
        .eq("booking_code", notes.booking_code)
        .single();

      if (!existing) {
        // Booking save karo
        const { error } = await supabaseAdmin.from("bookings").insert({
          booking_code: notes.booking_code,
          parking_id: notes.parking_id,
          user_id: notes.user_id,
          vehicle_number: notes.vehicle_id, // Abhi ke liye ID save kar rahe hain
          duration_hours: parseInt(notes.duration),
          total_price: payment.amount / 100,
          start_time: notes.start_time,
          end_time: notes.end_time,
          payment_id: payment.id
        });

        if (error) console.error("Webhook DB Insert Error:", error);
      }

      return NextResponse.json({ status: "ok" });
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}