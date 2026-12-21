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
            className="inline-flex items-center gap-1 hover:text-ink"
          >
            <ChevronLeft className="h-3 w-3" />
            {project.name}
          </Link>
        }
      />
      <div className="rounded-md border border-border bg-surface p-6 shadow-card">
        <UploadForm projectId={project.id} />
      </div>
    </div>
  );
}
