import DashboardView from "@/components/dashboard/DashboardView";

interface Props {
  params: Promise<{ periodo: string }>;
}

export default async function MesPage({ params }: Props) {
  const { periodo } = await params;
  return <DashboardView periodoSlug={periodo} />;
}
