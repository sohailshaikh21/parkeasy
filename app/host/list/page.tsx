"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, UploadCloud, MapPin, IndianRupee, CarFront } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Map, { Marker } from "react-map-gl/mapbox"; // Map import kiya
import "mapbox-gl/dist/mapbox-gl.css";

export default function HostListPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [areaLabel, setAreaLabel] = useState("");
  const [price, setPrice] = useState("");
  const [slots, setSlots] = useState("");
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Naya State Location ke liye (Default Bangalore)
  const [locationPin, setLocationPin] = useState({
    lat: 12.9716,
    lng: 77.5946
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert("Please login first!");
        router.push("/login");
        return;
      }

      let finalImageUrl = "https://images.unsplash.com/photo-1590674899484-d5640e854abe";

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from("parking-images")
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("parking-images")
          .getPublicUrl(fileName);
          
        finalImageUrl = publicUrl;
      }

      // Database me Location save kar rahe hain
      const { error } = await supabase.from("parkings").insert({
        name: name,
        area_label: areaLabel,
        price_per_hour_paise: parseInt(price) * 100,
        available_slots: parseInt(slots),
        cover_image_url: finalImageUrl,
        host_id: user.id,
        rating: 5.0,
        latitude: locationPin.lat,  // <-- Yahan lat save ho raha hai
        longitude: locationPin.lng  // <-- Yahan lng save ho raha hai
      });

      if (error) throw error;

      alert("Parking listed successfully! Waiting for Admin approval.");
      router.push("/host/dashboard");
      
    } catch (error: any) {
      console.error(error);
      alert("Error listing parking: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-20 flex h-[70px] items-center border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl">
        <Link href="/" className="mr-4 grid size-10 place-items-center rounded-full hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-[17px] font-bold">List Your Parking</h1>
      </header>

      <div className="mx-auto max-w-[600px] px-5 pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center hover:border-[#16C784] transition relative">
            {previewUrl ? (
              <div className="relative h-40 w-full overflow-hidden rounded-xl">
                <Image src={previewUrl} alt="Preview" fill className="object-cover" />
                <button 
                  type="button" 
                  onClick={() => { setImageFile(null); setPreviewUrl(null); }}
                  className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded"
                >
                  Remove
                </button>
              </div>
            ) : (
              <>
                <div className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500">
                  <UploadCloud size={24} />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700">Upload Parking Photo</p>
                <p className="text-xs text-slate-400 mb-3">Click here to select image from your device</p>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Parking Name</label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
              <CarFront size={18} className="text-slate-400" />
              <input required value={name} onChange={(e) => setName(e.target.value)} type="text" placeholder="e.g. My Garage" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Area / Locality</label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
              <MapPin size={18} className="text-slate-400" />
              <input required value={areaLabel} onChange={(e) => setAreaLabel(e.target.value)} type="text" placeholder="e.g. Indiranagar, Bengaluru" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>

          {/* NAYA: Map Picker Section */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-500">Pin Exact Location (Map par click karein)</label>
            <div className="h-[200px] w-full overflow-hidden rounded-xl border border-slate-200">
              <Map
                initialViewState={{
                  longitude: locationPin.lng,
                  latitude: locationPin.lat,
                  zoom: 12,
                }}
                mapStyle="mapbox://styles/mapbox/streets-v11"
                mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
                onClick={(e) => setLocationPin({ lat: e.lngLat.lat, lng: e.lngLat.lng })}
                cursor="crosshair"
              >
                <Marker longitude={locationPin.lng} latitude={locationPin.lat} anchor="bottom">
                  <MapPin size={32} className="text-red-500 fill-red-100 drop-shadow-lg" />
                </Marker>
              </Map>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Lat: {locationPin.lat.toFixed(4)}, Lng: {locationPin.lng.toFixed(4)}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Price (₹ / hour)</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
                <IndianRupee size={18} className="text-slate-400" />
                <input required value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="10" placeholder="40" className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Total Slots</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-[#16C784]">
                <CarFront size={18} className="text-slate-400" />
                <input required value={slots} onChange={(e) => setSlots(e.target.value)} type="number" min="1" placeholder="5" className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16C784] py-4 text-sm font-bold text-[#062b1d] shadow-lg transition hover:bg-[#0fbb78] disabled:opacity-70"
          >
            {loading ? "Uploading & Publishing..." : "Publish Parking"}
          </button>
        </form>
      </div>
    </main>
  );
}