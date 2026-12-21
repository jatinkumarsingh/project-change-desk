import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import UploadForm from "./UploadForm";
import { PageHeader } from "@/components/ui/page-header";
import { ChevronLeft } from "lucide-react";

export default async function UploadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const user = session!.user;
  if (user.role !== "DESIGNER" && user.role !== "ADMIN") {
    redirect(`/projects/${(await params).id}`);
  }
  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { id, orgId: user.orgId },
  });
  if (!project) notFound();

  return (
    <div>
      <PageHeader
        title="Upload a new version"
        description={`${project.name} — accepts .txt or text-based .pdf, up to 2 MB.`}
        breadcrumb={
          <Link
            href={`/projects/${project.id}`}
            className="group inline-flex items-center gap-1 rounded-md py-1 pr-2 text-ink-muted transition-colors hover:text-ink"
          >
            <ChevronLeft className="h-3 w-3" />
            {project.name}
          </Link>
        }
      />
      <div className="surface-card rounded-xl p-6">
        <UploadForm projectId={project.id} />
      </div>
    </div>
  );
}
