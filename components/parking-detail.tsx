'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowUpRight, BadgeCheck, CarFront, Check, ChevronLeft, ChevronRight, Clock3, Copy, CreditCard, MapPin, Navigation, ShieldCheck, Star, Zap } from 'lucide-react'

const photos = [
  { src: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?q=80&w=1000&auto=format&fit=crop', alt: 'Parking garage' },
  { src: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?q=80&w=1000&auto=format&fit=crop', alt: 'Secure entrance' },
  { src: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?q=80&w=1000&auto=format&fit=crop', alt: 'EV charging point' },
]

const facilities = [
  { name: 'CCTV', icon: ShieldCheck, available: true },
  { name: 'Covered', icon: CarFront, available: true },
  { name: 'EV charging', icon: Zap, available: true },
  { name: 'Security', icon: BadgeCheck, available: true },
  { name: 'Washroom', icon: Clock3, available: false },
  { name: 'Lighting', icon: Star, available: true },
]

const reviews = [
  { initials: 'AS', name: 'Ananya S.', date: '2 days ago', text: 'Super easy to find and really well lit. The EV charger was a great bonus.' },
  { initials: 'RK', name: 'Rahul K.', date: '1 week ago', text: 'Secure, spacious spot right in the heart of Indiranagar. Will book again.' },
  { initials: 'PM', name: 'Priya M.', date: '2 weeks ago', text: 'The attendant was helpful and check-in took less than a minute.' },
]

function Stars({ rating = 5, size = 14 }: { rating?: number; size?: number }) {
  return <span className="flex items-center gap-0.5 text-amber-400" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={size} fill={index < Math.floor(rating) ? 'currentColor' : 'none'} strokeWidth={1.8} />)}</span>
}

function SectionTitle({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  return <div className="mb-4 flex items-center justify-between"><h2 className="text-[17px] font-bold tracking-[-0.03em] text-[#0B1220]">{title}</h2>{trailing}</div>
}

export default function ParkingDetail({ status = 'ready' }: { status?: 'ready' | 'loading' | 'error' }) {
  const [activePhoto, setActivePhoto] = useState(0)
  const [copied, setCopied] = useState(false)
  const [booked, setBooked] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)

  if (status === 'loading') return <main aria-label="Loading parking details" className="min-h-screen animate-pulse bg-[#F8FAFC]"><div className="h-[280px] bg-slate-200 sm:h-[370px]" /><div className="mx-auto max-w-[720px] space-y-5 px-5 py-7"><div className="h-4 w-32 rounded-full bg-slate-200" /><div className="h-8 w-3/4 rounded-lg bg-slate-200" /><div className="h-4 w-1/2 rounded bg-slate-200" /><div className="h-20 rounded-2xl bg-white" /><div className="h-5 w-28 rounded bg-slate-200" /><div className="grid grid-cols-3 gap-3"><div className="h-20 rounded-2xl bg-white" /><div className="h-20 rounded-2xl bg-white" /><div className="h-20 rounded-2xl bg-white" /></div><div className="h-40 rounded-2xl bg-white" /></div></main>
  if (status === 'error') return <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-6"><div className="w-full max-w-sm rounded-[24px] border border-slate-100 bg-white p-8 text-center shadow-sm"><div className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-500"><MapPin size={23} /></div><h1 className="mt-5 text-xl font-extrabold tracking-[-0.04em]">Parking not found</h1><p className="mt-2 text-sm leading-6 text-slate-500">This parking spot may have been removed or is no longer available.</p><button onClick={() => history.back()} className="mt-6 h-11 w-full rounded-xl bg-[#16C784] text-sm font-bold text-[#073D2A] transition hover:bg-[#12b977]">Back to search</button></div></main>

  const movePhoto = (direction: number) => setActivePhoto((current) => (current + direction + photos.length) % photos.length)
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText('12, 5th Main Road, Indiranagar, Bengaluru 560038')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch { setCopied(false) }
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28 text-[#0B1220]">
      <div className="mx-auto w-full max-w-[1120px] md:px-7">
        <section className="relative h-[280px] overflow-hidden bg-slate-200 sm:h-[370px] md:mt-6 md:rounded-[24px]" aria-label="Parking photos">
          <div className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" onScroll={(event) => { const el = event.currentTarget; setActivePhoto(Math.round(el.scrollLeft / el.clientWidth)) }}>
            {photos.map((photo) => <div key={photo.src} className="relative h-full min-w-full snap-center"><Image src={photo.src} alt={photo.alt} fill priority sizes="(max-width: 768px) 100vw, 1120px" className="object-cover" /></div>)}
          </div>
          <button aria-label="Back to search" onClick={() => history.back()} className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/95 text-[#0B1220] shadow-md backdrop-blur transition hover:bg-white"><ArrowLeft size={19} /></button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#0B1220]/55 px-3 py-2 backdrop-blur-sm" aria-label={`Photo ${activePhoto + 1} of ${photos.length}`}>
            {photos.map((photo, index) => <button key={photo.src} aria-label={`Show photo ${index + 1}`} onClick={() => { const container = document.querySelector('[aria-label="Parking photos"] .snap-x'); container?.scrollTo({ left: index * (container as HTMLElement).clientWidth, behavior: 'smooth' }) }} className={`h-1.5 rounded-full transition-all ${index === activePhoto ? 'w-5 bg-white' : 'w-1.5 bg-white/55'}`} />)}
          </div>
          <div className="absolute right-4 top-4 rounded-full bg-[#0B1220]/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm">{activePhoto + 1} / {photos.length}</div>
          <button aria-label="Previous photo" onClick={() => movePhoto(-1)} className="absolute left-4 top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow md:flex"><ChevronLeft /></button>
          <button aria-label="Next photo" onClick={() => movePhoto(1)} className="absolute right-4 top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow md:flex"><ChevronRight /></button>
        </section>

        <div className="mx-auto max-w-[720px] px-5 sm:px-7 md:pt-2">
          <section className="border-b border-slate-200/80 py-6 sm:py-7">
            <div className="flex items-start justify-between gap-3">
              <div><div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-700"><span className="size-1.5 rounded-full bg-[#16C784]" />Verified parking</div><h1 className="text-[27px] font-extrabold leading-tight tracking-[-0.045em] sm:text-[32px]">Indiranagar Central</h1><p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#64748B]"><MapPin size={14} />Indiranagar, Bengaluru <span className="text-slate-300">·</span> 0.4 km away</p></div>
              <div className="pt-1 text-right"><div className="whitespace-nowrap text-[25px] font-extrabold tracking-[-0.05em] text-[#16A968]">₹40<span className="text-[13px] font-semibold tracking-normal">/hour</span></div><p className="text-[11px] text-slate-500">₹300 / day</p></div>
            </div>
            <div className="mt-4 flex items-center gap-2"><Stars rating={4.8} /><span className="text-[13px] font-bold">4.8</span><span className="text-[12px] text-slate-500">(124 reviews)</span></div>
          </section>

          <section className="my-5 flex items-center justify-between rounded-2xl border border-emerald-100 bg-white px-4 py-3.5 shadow-[0_3px_14px_rgba(11,18,32,0.035)]">
            <div className="flex items-center gap-3"><span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16C784] opacity-40" /><span className="relative inline-flex size-2.5 rounded-full bg-[#16C784]" /></span><div><p className="text-[14px] font-bold">12 slots available</p><p className="mt-0.5 text-[11px] text-slate-500">Live availability <span className="text-slate-300">·</span> updated 2 min ago</p></div></div>
            <div className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">LIVE</div>
          </section>

          <section className="py-4"><SectionTitle title="Facilities" /><div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">{facilities.map(({ name, icon: Icon, available }) => <div key={name} className={`flex flex-col items-center gap-2 rounded-2xl border px-2 py-3.5 ${available ? 'border-emerald-100 bg-white' : 'border-slate-100 bg-slate-50'}`}><Icon size={19} strokeWidth={1.8} className={available ? 'text-[#16A968]' : 'text-slate-300'} /><span className={`text-center text-[10px] font-medium ${available ? 'text-slate-700' : 'text-slate-400'}`}>{name}</span></div>)}</div></section>

          <section className="py-5"><SectionTitle title="Find your spot" /><div className="relative h-[166px] overflow-hidden rounded-2xl border border-slate-200 bg-[#E9F0E8]">
            <div className="absolute inset-0 opacity-80" aria-hidden="true"><div className="absolute -left-7 top-8 h-9 w-[120%] rotate-[13deg] rounded-full bg-white shadow-sm" /><div className="absolute -left-8 top-[94px] h-7 w-[120%] -rotate-[11deg] rounded-full bg-white shadow-sm" /><div className="absolute left-[29%] -top-10 h-[230px] w-7 rotate-[17deg] rounded-full bg-white shadow-sm" /><div className="absolute right-[22%] -top-10 h-[230px] w-8 -rotate-[21deg] rounded-full bg-white shadow-sm" /><div className="absolute left-5 top-3 size-9 rounded-full bg-[#D7E9D8]" /><div className="absolute bottom-2 right-7 size-14 rounded-full bg-[#D7E9D8]" /><div className="absolute left-[57%] top-[25%] flex size-10 -translate-x-1/2 items-center justify-center rounded-full rounded-bl-sm bg-[#16C784] text-white shadow-lg ring-4 ring-white/50"><MapPin size={19} fill="currentColor" /></div></div>
            <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700 shadow-sm backdrop-blur">Indiranagar, Bengaluru</div>
            <a href="https://maps.google.com/?q=12,5th+Main+Road,Indiranagar,Bengaluru" target="_blank" rel="noreferrer" className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B1220] px-3.5 py-2 text-[11px] font-semibold text-white shadow-md transition hover:bg-slate-800"><Navigation size={13} />Get directions<ArrowUpRight size={12} /></a>
          </div></section>

          <section className="py-4"><SectionTitle title="Address" /><div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4"><div className="flex items-start gap-3"><div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#16A968]"><MapPin size={17} /></div><p className="text-[12px] leading-5 text-slate-600">12, 5th Main Road, Indiranagar<br />Bengaluru, Karnataka 560038</p></div><button onClick={copyAddress} aria-label={copied ? 'Address copied' : 'Copy address'} className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50">{copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={15} />}</button></div>{copied && <p role="status" className="mt-2 text-right text-[11px] font-medium text-emerald-700">Address copied</p>}</section>

          <section className="py-4"><SectionTitle title="Operating hours" trailing={<span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">OPEN 24 HOURS</span>} /><div className="rounded-2xl border border-slate-100 bg-white px-4 py-3.5"><div className="flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-xl bg-slate-50 text-slate-500"><Clock3 size={17} /></div><div><p className="text-[12px] font-semibold">Every day</p><p className="mt-0.5 text-[11px] text-slate-500">12:00 AM – 11:59 PM</p></div></div></div></section>

          <section className="py-4"><SectionTitle title="Good to know" /><div className="rounded-2xl border border-slate-100 bg-white p-4"><ul className="flex flex-col gap-3 text-[12px] text-slate-600"><li className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-[#16C784]" />Maximum vehicle height: 2.1 m</li><li className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-[#16C784]" />Cars, SUVs and motorcycles welcome</li><li className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-[#16C784]" />No oversized vehicles or commercial vans</li></ul></div></section>

          <section className="py-4"><div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-[#FFFBF1] p-4"><div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><CreditCard size={17} /></div><div><h2 className="text-[13px] font-bold">Flexible cancellation</h2><p className="mt-1 text-[11px] leading-[1.6] text-slate-600">Cancel for free up to 1 hour before your booking starts. After that, your first hour is non-refundable.</p><button className="mt-2 text-[11px] font-bold text-amber-800 underline decoration-amber-300 underline-offset-2">Full cancellation policy</button></div></div></section>

          <section className="border-t border-slate-200/80 py-6"><SectionTitle title="What drivers say" trailing={<div className="flex items-center gap-1.5"><Stars rating={4.8} size={12} /><span className="text-[13px] font-bold">4.8</span></div>} />
            <div className="mb-5 flex items-center gap-4 rounded-2xl bg-white p-4"><div className="text-center"><p className="text-[34px] font-extrabold leading-none tracking-[-0.06em]">4.8</p><div className="mt-2"><Stars rating={4.8} size={11} /></div><p className="mt-1 text-[10px] text-slate-500">124 reviews</p></div><div className="flex flex-1 flex-col gap-1.5">{[5, 4, 3, 2, 1].map((rating, index) => <div key={rating} className="flex items-center gap-2"><span className="w-2 text-[9px] text-slate-500">{rating}</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#16C784]" style={{ width: `${[78, 16, 4, 1, 1][index]}%` }} /></div></div>)}</div></div>
            <div className="flex flex-col gap-3">{reviews.slice(0, showAllReviews ? 3 : 2).map((review) => <article key={review.initials} className="rounded-2xl border border-slate-100 bg-white p-4"><div className="flex items-center gap-2.5"><div className="flex size-8 items-center justify-center rounded-full bg-[#E8F8F1] text-[10px] font-bold text-emerald-800">{review.initials}</div><div className="flex-1"><p className="text-[11px] font-bold">{review.name}</p><p className="text-[10px] text-slate-400">{review.date}</p></div><Stars size={10} /></div><p className="mt-3 text-[11px] leading-[1.65] text-slate-600">{review.text}</p></article>)}</div>
            <button onClick={() => setShowAllReviews(!showAllReviews)} className="mt-4 text-[12px] font-bold text-emerald-700 hover:text-emerald-800">{showAllReviews ? 'Show fewer reviews' : 'View all 124 reviews'} <span aria-hidden="true">→</span></button>
          </section>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200/80 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[680px] items-center justify-between gap-4"><div><p className="text-[19px] font-extrabold tracking-[-0.04em]">₹40<span className="text-[12px] font-semibold tracking-normal text-slate-500">/hr</span></p><p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-slate-500"><span className="size-1.5 rounded-full bg-[#16C784]" />12 slots available</p></div><button onClick={() => setBooked(true)} className="flex h-12 min-w-[175px] items-center justify-center gap-2 rounded-[14px] bg-[#16C784] px-7 text-[14px] font-bold text-[#073D2A] shadow-[0_5px_14px_rgba(22,199,132,0.22)] transition hover:bg-[#12b977] active:scale-[0.98]">{booked ? <><Check size={16} />Request received</> : <>Book this spot<ArrowUpRight size={16} /></>}</button></div>
      </div>
    </main>
  )
}
