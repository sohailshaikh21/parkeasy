import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, bookingCode, parkingName, totalPrice } = await req.json();

    const data = await resend.emails.send({
      from: "ParkRent <onboarding@resend.dev>", // Free tier me ye hi use hota hai
      to: [email],
      subject: "Booking Confirmed! 🚗 - ParkRent",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
          <h2 style="color: #0B1220;">Your Parking is Confirmed! 🎉</h2>
          <p style="color: #64748B;">Hi there, your parking spot is successfully booked.</p>
          
          <div style="background-color: #F8FAFC; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Booking ID:</strong> <span style="color: #16C784; font-size: 18px; font-weight: bold;">${bookingCode}</span></p>
            <p style="margin: 5px 0;"><strong>Parking:</strong> ${parkingName}</p>
            <p style="margin: 5px 0;"><strong>Amount Paid:</strong> ₹${totalPrice}</p>
          </div>

          <p style="color: #64748B;">Show this Booking ID or your digital pass at the gate for entry.</p>
          <a href="https://parkeasy-kohl.vercel.app/bookings" style="display: inline-block; background-color: #16C784; color: #062b1d; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">View My Bookings</a>
          
          <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">Thank you for choosing ParkRent.</p>
        </div>
      `,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Email Error:", error);
    return NextResponse.json({ error });
  }
}