import ParkingDetail from '@/components/parking-detail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <ParkingDetail id={resolvedParams.id} />
}