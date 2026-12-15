import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import PageTransition from '@/components/PageTransition';
import Hero from '@/components/home/Hero';
import StatsBand from '@/components/home/StatsBand';
import FeaturedProjects from '@/components/home/FeaturedProjects';
import TerminalSection from '@/components/home/TerminalSection';
import SkillsSection from '@/components/home/SkillsSection';
import BlogTeaser from '@/components/home/BlogTeaser';
import ShortcutHint from '@/components/home/ShortcutHint';
import SectionBeam from '@/components/home/SectionBeam';
import InteractiveGridCanvas from '@/components/home/InteractiveGridCanvas';
import { getProjectsMerged } from '@/lib/projects-server';
import { SITE_PROFILE } from '@/lib/site-profile';

export default async function Home() {
  // Merged projects (Firestore + MDX fallback) so featured items stay consistent with /projects
  let projects: any[] = [];
  try {
    projects = await getProjectsMerged({ publishedOnly: true });
  } catch (error) {
    console.error('Error fetching projects:', error);
  }

  // Read blog MDX (latest-first for the home teaser)
  let posts: any[] = [];
  try {
    const blogDir = path.join(process.cwd(), 'content', 'blog');
    if (fs.existsSync(blogDir)) {
      posts = fs
        .readdirSync(blogDir)
        .filter((f) => f.endsWith('.mdx'))
        .map((filename) => {
          const markdownWithMeta = fs.readFileSync(path.join(blogDir, filename), 'utf-8');
          const { data: frontMatter } = matter(markdownWithMeta);
          return { slug: filename.replace(/\.mdx$/, ''), frontMatter };
        });
      posts.sort((a, b) => new Date(b.frontMatter.date || 0).getTime() - new Date(a.frontMatter.date || 0).getTime());
    }
  } catch (error) {
    console.error('Error fetching blog MDX:', error);
  }

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE_PROFILE.handle,
    url: SITE_PROFILE.site,
    jobTitle: 'Software Engineer & Open-Source Contributor',
    knowsAbout: ['AI Engineering', 'FinTech', 'Next.js', 'TypeScript', 'Machine Learning', 'Open-Source Systems'],
    sameAs: [
      SITE_PROFILE.github,
      SITE_PROFILE.linkedin,
      SITE_PROFILE.instagram,
    ],
  };

  return (
    <PageTransition>
      <script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <div className="relative">
        <InteractiveGridCanvas />
        <SectionBeam />
        <Hero />
        <StatsBand />
        <FeaturedProjects projects={projects} />
        <TerminalSection />
        <SkillsSection />
        <BlogTeaser posts={posts} />
        <ShortcutHint />
      </div>
    </PageTransition>
  );
}
