import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-20">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center px-5">
          <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-[17px] font-bold">Terms of Service</h1>
        </div>
      </header>
      <div className="mx-auto max-w-[800px] px-5 pt-8 text-slate-600 space-y-4">
        <h1 className="text-3xl font-extrabold text-[#0B1220] mb-6">Terms & Conditions</h1>
        <p>Last updated: December 2026</p>
        
        <h2 className="text-xl font-bold text-[#0B1220] mt-6">1. Acceptance of Terms</h2>
        <p>By accessing and using ParkRent, you agree to be bound by these Terms. If you do not agree, please do not use the platform.</p>

        <h2 className="text-xl font-bold text-[#0B1220] mt-6">2. Booking & Parking Rules</h2>
        <p>Drivers must park only in the designated spot for the booked duration. Overstaying may result in additional fees or towing at the driver's expense.</p>

        <h2 className="text-xl font-bold text-[#0B1220] mt-6">3. Host Responsibilities</h2>
        <p>Hosts must ensure the parking space is exactly as described and available for the booked time. Any misrepresentation may lead to account suspension.</p>

        <h2 className="text-xl font-bold text-[#0B1220] mt-6">4. Liability</h2>
        <p>ParkRent acts as a marketplace. We are not liable for any theft, damage, or accidents that occur on the parking premises.</p>
      </div>
    </main>
  );
}