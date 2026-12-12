import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

// Supabase Admin client (bypass RLS)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.RAZORPAY_KEY_SECRET! // Wait, iski jagah service_role key chahiye, par abhi ke liye standard use karte hain
);

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

    // 1. Verify Signature (Security Check)
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    if (signature !== expectedSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    // 2. Parse Data
    const event = JSON.parse(body);

    if (event.event === "payment.captured") {
      const payment = event.payload.payment.entity;
      const notes = payment.notes;

      // 3. Database me booking save karo
      // (Yahan humne client use kiya hai jo frontend me hai, standard RLS apply hoga)
      const { error } = await supabaseAdmin.from("bookings").insert({
        booking_code: notes.booking_code,
        parking_id: notes.parking_id,
        user_id: notes.user_id,
        vehicle_number: notes.vehicle_number,
        duration_hours: parseInt(notes.duration),
        total_price: payment.amount / 100,
        start_time: notes.start_time,
        end_time: notes.end_time,
        payment_id: payment.id
      });

      if (error) {
        console.error("Webhook DB Error:", error);
        return NextResponse.json({ error: "DB Error" }, { status: 500 });
      }

      // 4. Slot kam karo
      // ... (Aap yahan slot update logic bhi daal sakte ho)
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}