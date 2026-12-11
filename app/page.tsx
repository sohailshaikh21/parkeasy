'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import MapView from '@/components/MapView' 
import {
  ArrowRight, Bell, CalendarDays, CarFront, Check, ChevronDown, Clock3,
  Compass, Heart, Home, MapPin, Navigation, Search, ShieldCheck, Star,
  TicketCheck, UserRound, X,
} from 'lucide-react'

type ParkingSpot = {
  id: string
  name: string
  area: string
  distance: string
  price: number
  rating: number
  reviews: number
  slots: number
  image: string
  tag: string
  tone: string
  latitude: number
  longitude: number
}

const trustItems = [
  { icon: ShieldCheck, label: 'Verified parking' },
  { icon: Check, label: 'Secure payment' },
  { icon: TicketCheck, label: 'Easy QR entry' },
]

const steps = [
  { icon: Compass, title: 'Find your spot', text: 'Compare great parking options around you.' },
  { icon: TicketCheck, title: 'Book in seconds', text: 'Reserve ahead with secure, simple checkout.' },
  { icon: CarFront, title: 'Park with ease', text: 'Show your QR code and you’re on your way.' },
]

export default function Page() {
  const [location, setLocation] = useState('San Francisco, CA')
  const [duration, setDuration] = useState('2 hours')
  const [status, setStatus] = useState<'ready' | 'loading' | 'error'>('loading')
  const [saved, setSaved] = useState<string[]>([])
  const [spots, setSpots] = useState<ParkingSpot[]>([])

  useEffect(() => {
    async function fetchParkings() {
      try {
        const { data, error } = await supabase
          .from('parkings')
          .select('*')
          .eq('status', 'approved')
          
        if (error) throw error
        if (data) {
          const formattedData: ParkingSpot[] = data.map((dbSpot) => ({
            id: dbSpot.id,
            name: dbSpot.name,
            area: dbSpot.area_label,
            distance: '0.5 mi away',
            price: dbSpot.price_per_hour_paise / 100,
            rating: dbSpot.rating,
            reviews: 128,
            slots: dbSpot.available_slots,
            image: dbSpot.cover_image_url,
            tag: 'Verified', 
            tone: 'mint',
            latitude: dbSpot.latitude,
            longitude: dbSpot.longitude
          }))
          setSpots(formattedData)
        }
        setStatus('ready')
      } catch (err: any) {
        console.error('Error fetching:', err.message || err)
        setStatus('error')
      }
    }
    fetchParkings()
  }, [])

  function searchParking() {
    setStatus('loading')
    window.setTimeout(() => {
      if (location.toLowerCase().includes('offline')) setStatus('error')
      else setStatus('ready')
    }, 650)
  }

  function toggleSaved(name: string) {
    setSaved((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28 text-[#0B1220]">
      <header className="sticky top-0 z-20 border-b border-slate-100/90 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[1180px] items-center justify-between px-5 sm:px-8">
          <a href="#home" aria-label="ParkRent home" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[13px] bg-[#16C784] text-white shadow-[0_5px_12px_rgba(22,199,132,.22)]"><CarFront size={20} strokeWidth={2.5} /></span>
            <span className="text-[19px] font-extrabold tracking-[-0.8px]">Park<span className="text-[#16C784]">Rent</span></span>
          </a>
          <div className="flex items-center gap-2 sm:gap-3">
            
            <Link href="/notifications" aria-label="Notifications" className="relative hidden sm:grid size-10 place-items-center rounded-full text-slate-500 transition hover:bg-slate-50 hover:text-[#0B1220]">
              <Bell size={19} />
              <span className="absolute right-[8px] top-[7px] size-2 rounded-full border-2 border-white bg-[#16C784]" />
            </Link>
            
            <Link href="/host/dashboard" className="hidden sm:flex h-9 px-4 items-center justify-center rounded-full bg-slate-100 text-[12px] font-bold text-[#0B1220] hover:bg-slate-200 transition">
              Dashboard
            </Link>

            <Link href="/host/list" className="flex h-9 px-3 sm:px-4 items-center justify-center rounded-full bg-[#0B1220] text-[11px] sm:text-[12px] font-bold text-white shadow-sm hover:bg-slate-800 transition">
              List Your Space
            </Link>

            <Link href="/login" className="grid h-9 px-4 place-items-center rounded-full bg-[#e7f5ef] text-[11px] sm:text-[12px] font-bold text-[#178c60] ring-2 ring-white hover:bg-[#16C784] hover:text-white transition">
              Login
            </Link>
          </div>
        </div>
      </header>

      <div id="home" className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <section className="grid items-center gap-9 pb-8 pt-9 md:grid-cols-[1.03fr_.97fr] md:gap-14 md:pb-12 md:pt-14">
          <div className="relative z-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d9f4e8] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[1.15px] text-[#138655]"><span className="size-1.5 rounded-full bg-[#16C784]" /> Your spot is closer than you think</div>
            <h1 className="max-w-[560px] text-[42px] font-extrabold leading-[1.04] tracking-[-2.3px] sm:text-[54px] md:text-[60px]">Find parking <span className="text-[#16C784]">near you.</span></h1>
            <p className="mt-4 max-w-[400px] text-[15px] leading-6 text-slate-500 sm:text-[16px]">Skip the circling. Book verified parking in seconds and get on with your day.</p>

            <div className="mt-7 rounded-[22px] border border-slate-100 bg-white p-3 shadow-[0_12px_40px_rgba(15,23,42,.07)] sm:p-4">
              <label htmlFor="location" className="mb-2 block pl-1 text-[11px] font-bold uppercase tracking-[1.05px] text-slate-400">Where are you going?</label>
              <div className="flex items-center gap-3 rounded-[14px] border border-slate-100 bg-[#fbfcfd] px-3.5 py-3">
                <MapPin size={19} className="shrink-0 text-[#16C784]" />
                <input id="location" value={location} onChange={(event) => setLocation(event.target.value)} className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#0B1220] outline-none placeholder:text-slate-400" placeholder="Enter an address or place" />
                {location && <button aria-label="Clear location" onClick={() => setLocation('')} className="rounded-full p-1 text-slate-400 hover:bg-slate-100"><X size={15} /></button>}
                <button onClick={() => setLocation('San Francisco, CA')} className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#16a36d] hover:text-[#0b754b]"><Navigation size={14} /> <span className="hidden sm:inline">Current</span></button>
              </div>
              <div className="mt-3 grid grid-cols-[1fr_1fr] gap-2.5">
                <label className="flex min-w-0 items-center gap-2.5 rounded-[14px] border border-slate-100 px-3 py-3 transition focus-within:border-[#16C784]">
                  <CalendarDays size={17} className="shrink-0 text-slate-400" />
                  <span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-[.8px] text-slate-400">Arriving</span><input aria-label="Arrival date and time" type="datetime-local" defaultValue="2026-12-01T10:00" className="mt-0.5 w-full min-w-0 bg-transparent text-[12px] font-semibold text-[#0B1220] outline-none" /></span>
                </label>
                <label className="flex min-w-0 items-center gap-2.5 rounded-[14px] border border-slate-100 px-3 py-3 transition focus-within:border-[#16C784]">
                  <Clock3 size={17} className="shrink-0 text-slate-400" />
                  <span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-[.8px] text-slate-400">Duration</span><span className="relative mt-0.5 block"><select aria-label="Parking duration" value={duration} onChange={(event) => setDuration(event.target.value)} className="w-full appearance-none bg-transparent pr-5 text-[13px] font-semibold text-[#0B1220] outline-none"><option>1 hour</option><option>2 hours</option><option>4 hours</option><option>All day</option></select><ChevronDown size={13} className="pointer-events-none absolute right-0 top-1 text-slate-500" /></span></span>
                </label>
              </div>
              <button onClick={searchParking} disabled={!location.trim() || status === 'loading'} className="mt-3 flex h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#16C784] text-[14px] font-bold text-[#062b1d] shadow-[0_6px_16px_rgba(22,199,132,.2)] transition hover:-translate-y-0.5 hover:bg-[#0fbb78] hover:shadow-[0_9px_20px_rgba(22,199,132,.26)] disabled:cursor-not-allowed disabled:opacity-70">
                {status === 'loading' ? <><span className="size-4 animate-spin rounded-full border-2 border-[#062b1d]/25 border-t-[#062b1d]" /> Finding your spot…</> : <><Search size={17} strokeWidth={2.5} /> Search parking <ArrowRight size={16} /></>}
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2 pl-1 text-[11px] text-slate-400"><ShieldCheck size={14} className="text-[#16C784]" /> Free cancellation on most bookings</div>
          </div>

          <div className="relative hidden min-h-[410px] md:block">
            <div className="absolute inset-5 overflow-hidden rounded-[34px] bg-[#d9eee3]">
              <Image src="https://images.unsplash.com/photo-1590674899484-d5640e854abe?q=80&w=1000&auto=format&fit=crop" alt="A clean, modern parking garage with a parked car" fill priority sizes="(max-width: 1180px) 45vw, 540px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/50 via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between text-white">
                <div><p className="text-[11px] font-semibold uppercase tracking-[1.2px] text-white/75">Make room for your day</p><p className="mt-1 text-[25px] font-bold tracking-[-.7px]">Park smarter.</p></div>
                <div className="grid size-11 place-items-center rounded-full bg-white/20 backdrop-blur-md"><ArrowRight size={20} /></div>
              </div>
            </div>
            <div className="absolute left-0 top-12 flex items-center gap-2.5 rounded-[15px] border border-slate-100 bg-white px-3.5 py-3 shadow-[0_9px_30px_rgba(15,23,42,.12)]"><span className="grid size-9 place-items-center rounded-xl bg-[#e5f9ef] text-[#11a66a]"><MapPin size={18} /></span><span><span className="block text-[12px] font-bold">Your perfect spot</span><span className="block text-[10px] text-slate-400">Just around the corner</span></span></div>
            <div className="absolute bottom-12 right-0 flex items-center gap-2 rounded-[14px] border border-slate-100 bg-white px-3 py-2.5 shadow-[0_9px_30px_rgba(15,23,42,.12)]"><span className="flex -space-x-2"><span className="grid size-7 place-items-center rounded-full border-2 border-white bg-[#e9d7c7] text-[9px] font-bold">AM</span><span className="grid size-7 place-items-center rounded-full border-2 border-white bg-[#d9e8f6] text-[9px] font-bold">KL</span><span className="grid size-7 place-items-center rounded-full border-2 border-white bg-[#daf1e5] text-[9px] font-bold">+</span></span><span className="text-[11px] font-semibold">Loved by local drivers</span></div>
          </div>
        </section>

        <section aria-label="Our promises" className="-mx-5 flex gap-2 overflow-x-auto border-y border-slate-100 bg-white/60 px-5 py-3.5 [scrollbar-width:none] sm:mx-0 sm:justify-center sm:gap-6 sm:rounded-2xl sm:border-0 sm:bg-white sm:py-4 sm:shadow-[0_3px_16px_rgba(15,23,42,.035)]">
          {trustItems.map(({ icon: Icon, label }) => <div key={label} className="flex shrink-0 items-center gap-2 rounded-full bg-[#f3faf6] px-3 py-2 text-[11px] font-semibold text-slate-600 sm:bg-transparent sm:px-2"><span className="grid size-6 place-items-center rounded-full bg-[#dff8eb] text-[#13a96c]"><Icon size={13} strokeWidth={2.5} /></span>{label}</div>)}
        </section>

        <section id="search" className="pb-10 pt-9 sm:pt-12">
          
          <div className="mb-8">
            <h2 className="text-[24px] font-extrabold tracking-[-.8px] mb-4">Explore on Map</h2>
            <MapView spots={spots} />
          </div>

          <div className="mb-5 flex items-end justify-between gap-4">
            <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[1.6px] text-[#15a86c]">Handpicked for you</p><h2 className="text-[24px] font-extrabold tracking-[-.8px] sm:text-[28px]">Popular nearby</h2><p className="mt-1 text-[12px] text-slate-400">The best spots around San Francisco</p></div>
            <button className="mb-1 flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#128855] transition hover:gap-2">View all <ArrowRight size={14} /></button>
          </div>
          
          {status === 'error' ? <div className="rounded-[20px] border border-red-100 bg-white px-5 py-10 text-center shadow-sm"><div className="mx-auto grid size-12 place-items-center rounded-2xl bg-red-50 text-[#DC2626]"><X size={22} /></div><h3 className="mt-3 text-[16px] font-bold">Couldn’t load parking</h3><p className="mt-1 text-[13px] text-slate-500">Check database connection or try again.</p><button onClick={searchParking} className="mt-4 rounded-xl bg-[#16C784] px-5 py-2.5 text-[12px] font-bold text-[#062b1d] hover:bg-[#0fbb78]">Try again</button></div> 
          : status === 'loading' ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map((i) => <div key={i} className="overflow-hidden rounded-[18px] border border-slate-100 bg-white"><div className="h-[155px] animate-pulse bg-slate-100"/><div className="p-4"><div className="h-4 w-3/4 animate-pulse rounded bg-slate-100"/><div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-slate-100"/><div className="mt-5 h-7 w-full animate-pulse rounded bg-slate-100"/></div></div>)}</div> 
          : spots.length === 0 ? <div className="rounded-[20px] border border-slate-100 bg-white px-5 py-10 text-center shadow-sm"><h3 className="mt-3 text-[16px] font-bold">No parking found in DB</h3><p className="mt-1 text-[13px] text-slate-500">Add data in Supabase to see it here.</p></div> 
          : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {spots.map((spot) => (
              <Link key={spot.id} href={`/detail/${spot.id}`} className="group block overflow-hidden rounded-[18px] border border-slate-100 bg-white shadow-[0_3px_12px_rgba(15,23,42,.035)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_26px_rgba(15,23,42,.1)]">
                <div className="relative h-[166px] overflow-hidden bg-slate-100"><Image src={spot.image} alt={`Parking at ${spot.name}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px" className="object-cover transition duration-500 group-hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#0b754b] shadow-sm">{spot.tag}</span><button aria-label={`Save ${spot.name}`} onClick={(e) => {e.preventDefault(); toggleSaved(spot.name)}} className={`absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 ${saved.includes(spot.name) ? 'text-red-500' : 'text-slate-500'}`}><Heart size={16} fill={saved.includes(spot.name) ? 'currentColor' : 'none'} /></button><span className="absolute bottom-3 left-3 rounded-full bg-[#e4fbef] px-2.5 py-1 text-[10px] font-bold text-[#0a7e4e]">{spot.slots} spots left</span></div>
                <div className="p-4"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-[14px] font-bold tracking-[-.2px]">{spot.name}</h3><p className="mt-1 truncate text-[11px] text-slate-500">{spot.area}</p></div><span className="flex shrink-0 items-center gap-1 rounded-md bg-[#fff9e9] px-1.5 py-1 text-[11px] font-bold text-[#a77713]"><Star size={12} fill="currentColor" />{spot.rating}</span></div><div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3"><div><span className="text-[20px] font-extrabold tracking-[-.8px]">₹{spot.price}</span><span className="text-[11px] text-slate-400"> / hour</span></div><span className="text-[10px] text-slate-400">{spot.distance}</span></div></div>
              </Link>
            ))}
          </div>}
        </section>

        <section className="mb-8 rounded-[24px] bg-[#0B1220] px-5 py-7 text-white sm:px-8 sm:py-9">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-[1.6px] text-[#63e6ad]">ParkRent, made easy</p><h2 className="text-[23px] font-extrabold tracking-[-.7px]">A better way to park.</h2></div><p className="max-w-[330px] text-[12px] leading-5 text-slate-400">From first search to final stop, we’ve got the details covered.</p></div>
          <div className="grid gap-3 sm:grid-cols-3">{steps.map(({ icon: Icon, title, text }, index) => <div key={title} className="rounded-[17px] border border-white/10 bg-white/[.045] p-4 transition hover:bg-white/[.08]"><div className="mb-4 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-[13px] bg-[#16C784]/15 text-[#5be0a8]"><Icon size={19} /></span><span className="text-[11px] font-semibold text-slate-500">0{index + 1}</span></div><h3 className="text-[13px] font-bold">{title}</h3><p className="mt-1.5 text-[11px] leading-5 text-slate-400">{text}</p></div>)}</div>
        </section>
      </div>

      <footer className="border-t border-slate-100 bg-white py-6 mb-16 sm:mb-0">
        <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-center gap-4 px-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-xs text-slate-500">© 2026 ParkRent. All rights reserved.</p>
          <div className="flex gap-4 text-xs font-bold text-slate-500">
            <Link href="/terms" className="hover:text-[#16C784] transition">Terms</Link>
            <Link href="/privacy" className="hover:text-[#16C784] transition">Privacy</Link>
            <Link href="/refund" className="hover:text-[#16C784] transition">Refund Policy</Link>
          </div>
        </div>
      </footer>

      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-100 bg-white/95 px-3 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[540px] items-center justify-around">
          {[{ label: 'Home', icon: Home, active: true }, { label: 'Search', icon: Search, active: false }, { label: 'Bookings', icon: TicketCheck, active: false }, { label: 'Profile', icon: UserRound, active: false }].map(({ label, icon: Icon, active }) => (
            <a 
              key={label} 
              href={
                label === 'Home' ? '/' : 
                label === 'Search' ? '/#search' : 
                label === 'Bookings' ? '/bookings' : 
                '/profile'
              } 
              aria-current={active ? 'page' : undefined} 
              className={`flex min-w-[62px] flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition hover:bg-slate-50 ${active ? 'text-[#11a66a]' : 'text-slate-400 hover:text-slate-700'}`}
            >
              <Icon size={19} strokeWidth={active ? 2.5 : 2} />
              <span>{label}</span>
            </a>
          ))}
        </div>
      </nav>
    </main>
  )
}

