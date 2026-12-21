import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import OrgForm from "./OrgForm";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Settings } from "lucide-react";

export default async function AdminOrgPage() {
  const session = await auth();
  const user = session!.user;
  if (user.role !== "ADMIN") {
    return (
      <EmptyState
        icon={<Settings className="h-5 w-5" />}
        title="Admins only"
        description="This page is restricted to users with the ADMIN role."
      />
    );
  }
  const org = await prisma.organisation.findUnique({
    where: { id: user.orgId },
  });
  if (!org) return <p>Org not found.</p>;

  return (
    <div>
      <PageHeader
        title="Organisation settings"
        description="Branding, approval rules, and metadata for your tenant."
      />
      <div className="rounded-md border border-border bg-surface p-6 shadow-card">
        <OrgForm
          initial={{
            name: org.name,
            brandingPrimary: org.brandingPrimary,
            brandingLogoUrl: org.brandingLogoUrl ?? "",
            requireReviewer: org.requireReviewer,
            minReviewers: org.minReviewers,
          }}
        />
      </div>
    </div>
  );
}
