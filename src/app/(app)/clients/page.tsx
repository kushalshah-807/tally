import { getClients } from "@/app/(app)/actions";
import { ClientsView } from "@/components/clients-view";

export const metadata = { title: "Clients · Tally" };

export default async function ClientsPage() {
  const clients = await getClients();
  return <ClientsView clients={clients} />;
}


