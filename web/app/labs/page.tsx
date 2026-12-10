import LabsCommandCenter from "@/components/LabsCommandCenter";
import { getLabs } from "@/lib/labs";

export default async function LabsPage() {
  const allLabs = await getLabs();
  return <LabsCommandCenter initialLabs={allLabs} />;
}
