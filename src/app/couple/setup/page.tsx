import { redirect } from "next/navigation";
import { getCouplePrimaryWedding, getSessionCouple } from "@/lib/auth";
import { displayPhone } from "@/lib/format";
import { CoupleSetupWizard } from "@/components/CoupleSetupWizard";

export const dynamic = "force-dynamic";

export default async function CoupleSetupPage() {
  const couple = await getSessionCouple();
  if (!couple) {
    redirect("/couple/login");
  }

  const existingWedding = await getCouplePrimaryWedding(couple.id);
  if (existingWedding) {
    redirect("/couple/dashboard");
  }

  const identity = couple.phone ? displayPhone(couple.phone) : couple.email ?? "";
  return <CoupleSetupWizard couplePhone={identity} />;
}
