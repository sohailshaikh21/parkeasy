import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-20">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[800px] items-center px-5">
          <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-[17px] font-bold">Privacy Policy</h1>
        </div>
      </header>
      <div className="mx-auto max-w-[800px] px-5 pt-8 text-slate-600 space-y-4">
        <h1 className="text-3xl font-extrabold text-[#0B1220] mb-6">Privacy Policy</h1>
        <p>Last updated: December 2026</p>
        
        <h2 className="text-xl font-bold text-[#0B1220] mt-6">1. Information We Collect</h2>
        <p>We collect your name, email, phone number, and vehicle details to facilitate the booking process. We also collect location data to show nearby parking spots.</p>

        <h2 className="text-xl font-bold text-[#0B1220] mt-6">2. How We Use Data</h2>
        <p>Your data is used strictly to process payments, generate QR passes, and communicate booking details to you and the host.</p>

        <h2 className="text-xl font-bold text-[#0B1220] mt-6">3. Data Security</h2>
        <p>We use industry-standard security measures (SSL encryption, secure databases) to protect your personal information.</p>
      </div>
    </main>
  );
}