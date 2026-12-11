"use client";

import Map, { Marker } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin } from "lucide-react";
import { useRouter } from "next/navigation"; // <-- Ye add kiya hai

export default function MapView({ spots }: { spots: any[] }) {
  const router = useRouter(); // Router initialize kiya

  return (
    <div className="h-[300px] w-full overflow-hidden rounded-2xl shadow-sm border border-slate-200">
      <Map
        initialViewState={{
          longitude: 77.5946,
          latitude: 12.9716,
          zoom: 11,
        }}
        mapStyle="mapbox://styles/mapbox/streets-v11"
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      >
        {spots.map((spot) => (
          <Marker 
            key={spot.id} 
            longitude={spot.longitude || 77.5946} 
            latitude={spot.latitude || 12.9716}
            anchor="bottom"
          >
            {/* Yahan onClick event add kiya hai */}
            <div 
              onClick={() => router.push(`/detail/${spot.id}`)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="bg-[#16C784] text-white text-[10px] font-bold px-2 py-1 rounded-md mb-1 shadow-md group-hover:scale-110 transition">
                ₹{spot.price}
              </div>
              <MapPin size={24} className="text-[#16C784] fill-white drop-shadow-md" />
            </div>
          </Marker>
        ))}
      </Map>
    </div>
  );
}