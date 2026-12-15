import fs from 'fs';
import path from 'path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Calendar, Code2, ExternalLink, Layers, UserCheck } from 'lucide-react';
import PageTransition from '@/components/PageTransition';
import { ProjectCover, ProjectGallery, ProjectVideo } from '@/components/ProjectMedia';
import { createMetadata } from '@/lib/seo';
import { isSafeSlug } from '@/lib/api-utils';
import { getProjectsMerged } from '@/lib/projects-server';

export const dynamicParams = true;

export async function generateStaticParams() {
  const dir = path.join(process.cwd(), 'content', 'projects');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((filename) => ({ slug: filename.replace(/\.mdx$/, '') }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSafeSlug(slug)) {
    return createMetadata({ title: 'Project Not Found', path: `/projects/${slug}`, noIndex: true });
  }
  const projects = await getProjectsMerged({ publishedOnly: true });
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return createMetadata({ title: 'Project Not Found', path: `/projects/${slug}`, noIndex: true });
  }

  const ogFallback = `/api/og?title=${encodeURIComponent(project.title)}&category=${encodeURIComponent(
    project.category || 'Project'
  )}`;

  return createMetadata({
    title: project.title,
    description: project.description,
    path: `/projects/${slug}`,
    image: project.coverImage || ogFallback,
    tags: project.techStack,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSafeSlug(slug)) {
    notFound();
  }

  const projects = await getProjectsMerged({ publishedOnly: true });
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    notFound();
  }

  const types = Array.isArray(project.type) ? project.type.join(' · ') : project.type;
  const cleanContent = project.content.replace(/^---[\s\S]*?---/, '').trim();

  return (
    <PageTransition>
      <article className="max-w-4xl mx-auto space-y-8 pb-12">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 -ml-3 rounded-xl text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </Link>

          <div className="flex items-center gap-2">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand)] transition-colors"
              >
                <Code2 className="w-4 h-4" />
                <span>Source</span>
              </a>
            )}
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--brand)] text-[var(--brand-contrast)] text-xs font-bold hover:brightness-110 transition-all"
              >
                <span>Live Demo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-md bg-[var(--brand-bg)] text-[var(--brand)] font-semibold">
              {project.category}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[var(--bg-muted)] text-[var(--text-muted)] border border-[var(--border-default)] flex items-center gap-1">
              <Layers className="w-3 h-3" />
              {types}
            </span>
            {project.date && (
              <span className="px-2.5 py-1 rounded-md bg-[var(--bg-muted)] text-[var(--text-muted)] border border-[var(--border-default)] flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {project.date}
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            {project.title}
          </h1>

          {project.role && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-primary)]">
              <UserCheck className="w-3.5 h-3.5 text-[var(--brand)]" />
              <span>Role: {project.role}</span>
            </div>
          )}

          <p className="text-base text-[var(--text-muted)] leading-relaxed max-w-3xl">
            {project.description}
          </p>
        </header>

        {project.metrics && project.metrics.length > 0 && (
          <section aria-label="Case study metrics" className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {project.metrics.map((metric) => (
              <div
                key={`${metric.label}-${metric.value}`}
                className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-1"
              >
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  {metric.label}
                </p>
                <p className="text-lg font-display font-bold text-[var(--text-primary)]">
                  {metric.value}
                </p>
              </div>
            ))}
          </section>
        )}

        {(project.coverImage || project.demoVideo || (project.gallery && project.gallery.length > 0)) && (
          <section className="space-y-4">
            {project.coverImage && (
              <div className="overflow-hidden rounded-2xl border border-[var(--border-default)]">
                <ProjectCover project={project} tall />
              </div>
            )}
            {project.demoVideo && <ProjectVideo url={project.demoVideo} title={project.title} />}
            {project.gallery && project.gallery.length > 0 && <ProjectGallery project={project} />}
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Technical Write-up
            </h2>
            {cleanContent ? (
              <div className="prose prose-sm max-w-none text-[var(--text-muted)] prose-headings:text-[var(--text-primary)] prose-strong:text-[var(--text-primary)] prose-a:text-[var(--brand)]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanContent}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Detailed architecture notes are available in the source repository.
              </p>
            )}
          </div>

          <aside className="space-y-6">
            {project.features.length > 0 && (
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Key Highlights
                </h2>
                <ul className="space-y-2 text-xs text-[var(--text-muted)]">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="text-[var(--brand)] font-bold mt-0.5">•</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.techStack.length > 0 && (
              <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Tech Stack
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 text-[11px] font-mono rounded-md bg-[var(--bg-muted)] text-[var(--text-primary)] border border-[var(--border-default)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </PageTransition>
  );
}
