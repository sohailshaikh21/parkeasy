import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, parkingId, userId, vehicleId, duration, startTime, endTime, bookingCode } = body;

    const instance = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const options = {
      amount: amount * 100, 
      currency: "INR",
      receipt: bookingCode,
      notes: {
        parking_id: parkingId,
        user_id: userId,
        vehicle_id: vehicleId,
        duration: duration,
        start_time: startTime,
        end_time: endTime,
        booking_code: bookingCode
      }
    };

    const order = await instance.orders.create(options);
    return NextResponse.json(order);
  } catch (error) {
    console.error("Razorpay Error:", error);
    return NextResponse.json({ error: "Error creating order" }, { status: 500 });
  }
}