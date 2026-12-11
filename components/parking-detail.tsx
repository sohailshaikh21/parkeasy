"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Map, { Marker } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { ArrowLeft, MapPin, Navigation, ShieldCheck, Star, Clock, CarFront, ArrowRight, MessageSquare } from "lucide-react";

export default function ParkingDetail({ id }: { id: string }) {
  const [parking, setParking] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Fetch Parking
        const { data: parkingData, error: parkingError } = await supabase.from("parkings").select("*").eq("id", id).single();
        if (parkingError) throw parkingError;
        setParking(parkingData);

        // 2. Fetch Reviews
        const { data: reviewData, error: reviewError } = await supabase
          .from("reviews")
          .select("*")
          .eq("parking_id", id)
          .order("created_at", { ascending: false });
          
        if (!reviewError && reviewData) {
          setReviews(reviewData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading || !parking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="size-10 animate-spin rounded-full border-4 border-[#16C784] border-t-transparent"></div>
      </div>
    );
  }

  const priceInRupees = parking.price_per_hour_paise / 100;
  
  // Calculate average rating
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
    : "New";

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-24 text-[#0B1220]">
      
      <div className="mx-auto max-w-[1180px] md:px-8">
        
        {/* Hero Image Section */}
        <div className="relative h-[300px] w-full md:h-[450px] md:rounded-b-[32px] overflow-hidden shadow-sm">
          <Image src={parking.cover_image_url || "https://images.unsplash.com/photo-1590674899484-d5640e854abe"} alt={parking.name} fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
          <Link href="/" className="absolute left-5 top-5 grid size-10 place-items-center rounded-full bg-white/90 backdrop-blur-md shadow-sm">
            <ArrowLeft size={20} className="text-slate-800" />
          </Link>
        </div>

        {/* Main Content */}
        <div className="mx-auto max-w-[800px] rounded-t-[32px] bg-[#F8FAFC] px-5 pt-8 md:-mt-10 md:relative md:z-10 md:px-8 md:pb-10 md:shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-extrabold tracking-[-1px]">{parking.name}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin size={16} className="text-[#16C784]" /> {parking.area_label}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[24px] font-extrabold text-[#16C784]">₹{priceInRupees}<span className="text-sm font-semibold text-slate-500">/hr</span></p>
              <div className="mt-1 flex items-center justify-end gap-1 text-sm font-bold text-[#a77713]">
                <Star size={14} fill="currentColor" /> {avgRating}
              </div>
            </div>
          </div>

          {/* Availability Bar */}
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#d9f4e8] bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="relative flex size-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16C784] opacity-75"></span>
                <span className="relative inline-flex size-3 rounded-full bg-[#16C784]"></span>
              </span>
              <div>
                <p className="text-sm font-bold text-[#0B1220]">{parking.available_slots} slots available</p>
                <p className="text-xs text-slate-500">Live availability</p>
              </div>
            </div>
            <ShieldCheck size={24} className="text-[#16C784]" />
          </div>

          {/* Facilities (Mock) */}
          <div className="mt-8">
            <h3 className="text-lg font-bold">Facilities</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[{ icon: ShieldCheck, label: "CCTV" }, { icon: CarFront, label: "Covered" }, { icon: Clock, label: "24/7 Access" }].map((fac, i) => (
                <div key={i} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white p-3 text-sm font-semibold text-slate-700">
                  <fac.icon size={18} className="text-[#16C784]" /> {fac.label}
                </div>
              ))}
            </div>
          </div>

          {/* Map Section */}
          <div className="mt-8">
            <h3 className="text-lg font-bold">Location</h3>
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-white">
              <div className="h-[200px] w-full relative">
                <Map initialViewState={{ longitude: parking.longitude || 77.5946, latitude: parking.latitude || 12.9716, zoom: 14 }} mapStyle="mapbox://styles/mapbox/streets-v11" mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}>
                  <Marker longitude={parking.longitude || 77.5946} latitude={parking.latitude || 12.9716} anchor="bottom">
                    <MapPin size={32} className="text-red-500 fill-red-100 drop-shadow-lg" />
                  </Marker>
                </Map>
              </div>
            </div>
          </div>

          {/* REVIEWS SECTION */}
          <div className="mt-8">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <MessageSquare size={20} className="text-[#16C784]"/> 
              Reviews ({reviews.length})
            </h3>
            
            {reviews.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-6 text-center text-sm text-slate-500">
                No reviews yet. Be the first one to review after your booking!
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex text-yellow-400">
                        {[...Array(rev.rating)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{rev.comment || "No comment provided."}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/95 p-4 backdrop-blur-xl pb-[max(env(safe-area-inset-bottom),16px)]">
        <div className="mx-auto flex max-w-[800px] items-center justify-between">
          <div>
            <p className="text-xl font-extrabold">₹{priceInRupees} <span className="text-sm font-normal text-slate-500">/ hour</span></p>
            <p className="text-xs text-[#16C784] font-semibold">{parking.available_slots} spots left</p>
          </div>
          <Link href={`/booking/${id}`} className="flex items-center gap-2 rounded-xl bg-[#16C784] px-8 py-3.5 text-sm font-bold text-[#062b1d] shadow-lg transition hover:bg-[#0fbb78]">
            Book this spot <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}