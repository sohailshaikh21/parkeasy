import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export async function POST(req: Request) {
  try {
    const { payment_id, amount } = await req.json();

    if (!payment_id) {
      return NextResponse.json({ error: "Payment ID is required" }, { status: 400 });
    }

    const instance = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    // Razorpay refund API call
    const refund = await instance.payments.refund(payment_id, {
      amount: amount * 100, // Paise me
      speed: "normal",
      notes: {
        reason: "User cancelled the booking",
      },
    });

    return NextResponse.json(refund);
  } catch (error: any) {
    console.error("Refund Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}