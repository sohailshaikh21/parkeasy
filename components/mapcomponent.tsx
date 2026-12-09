"use client";

import Map, { Marker } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { MapPin } from "lucide-react";

export default function MapComponent({ spots }: { spots: any[] }) {
  return (
    <div className="h-[300px] w-full overflow-hidden rounded-2xl shadow-sm border border-slate-200">
      <Map
        initialViewState={{
          longitude: 77.5946, // Bangalore default location
          latitude: 12.9716,
          zoom: 11,
        }}
        mapStyle="mapbox://styles/mapbox/streets-v11"
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      >
        {spots.map((spot, index) => (
          <Marker 
            key={spot.id} 
            // Har pin ko thoda alag dikhane ke liye temporary math lagaya hai
            longitude={77.5946 + (index * 0.02 - 0.04)} 
            latitude={12.9716 + (index * 0.02 - 0.04)}
            anchor="bottom"
          >
            <div className="flex flex-col items-center cursor-pointer group">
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