"use client";
import ParkingDetail from '@/components/parking-detail'

export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams
  const status = state === 'loading' || state === 'error' ? state : 'ready'
  return <ParkingDetail status={status} />
}
