import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import PageTransition from '@/components/PageTransition';
import ProjectsClient from '@/components/ProjectsClient';
import { isSafeSlug } from '@/lib/api-utils';
import { getProjectsMerged } from '@/lib/projects-server';

export default async function ProjectsServer({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  if (slug && isSafeSlug(slug)) {
    redirect(`/projects/${encodeURIComponent(slug)}`);
  }

  // Hybrid: Firestore (dari /admin) menang atas MDX bila slug sama.
  const projects = await getProjectsMerged({ publishedOnly: true });

  return (
    <PageTransition>
      <Suspense fallback={null}>
        <ProjectsClient projects={projects} />
      </Suspense>
    </PageTransition>
  );
}
