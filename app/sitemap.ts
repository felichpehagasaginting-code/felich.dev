import { MetadataRoute } from 'next';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

function getMdxLastModified(filePath?: string) {
  if (!filePath || !fs.existsSync(filePath)) {
    return new Date('2026-06-24').toISOString();
  }
  const file = fs.readFileSync(filePath, 'utf-8');
  const { data } = matter(file);
  const frontmatterDate = data.updated ?? data.date;
  if (frontmatterDate) {
    return new Date(frontmatterDate).toISOString();
  }
  return fs.statSync(filePath).mtime.toISOString();
}

function getPageLastModified(filePath?: string) {
  if (!filePath || !fs.existsSync(filePath)) {
    return new Date('2026-06-24').toISOString();
  }
  return fs.statSync(filePath).mtime.toISOString();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://felich.dev';
  const appDir = path.join(process.cwd(), 'app');

  const staticRoutes = [
    { route: '', file: path.join(appDir, 'page.tsx'), priority: 1 },
    { route: '/about', file: path.join(appDir, 'about', 'page.tsx'), priority: 0.8 },
    { route: '/projects', file: path.join(appDir, 'projects', 'page.tsx'), priority: 0.8 },
    { route: '/dashboard', file: path.join(appDir, 'dashboard', 'page.tsx'), priority: 0.7 },
    { route: '/achievements', file: path.join(appDir, 'achievements', 'page.tsx'), priority: 0.8 },
    { route: '/contact', file: path.join(appDir, 'contact', 'page.tsx'), priority: 0.8 },
    { route: '/guestbook', file: path.join(appDir, 'guestbook', 'page.tsx'), priority: 0.8 },
    { route: '/links', file: path.join(appDir, 'links', 'page.tsx'), priority: 0.8 },
    { route: '/uses', file: path.join(appDir, 'uses', 'page.tsx'), priority: 0.8 },
    { route: '/blog', file: path.join(appDir, 'blog', 'page.tsx'), priority: 0.8 },
  ].map(({ route, file, priority }) => ({
    url: `${baseUrl}${route}`,
    lastModified: getPageLastModified(file),
    changeFrequency: 'weekly' as const,
    priority,
  }));

  // Dynamic Blog Routes (.mdx only)
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const blogDir = path.join(process.cwd(), 'content', 'blog');
    if (fs.existsSync(blogDir)) {
      const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.mdx'));
      blogRoutes = files.map((filename) => ({
        url: `${baseUrl}/blog/${filename.replace(/\.mdx$/, '')}`,
        lastModified: getMdxLastModified(path.join(blogDir, filename)),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
    }
  } catch (err) {
    console.error('Sitemap blog error:', err);
  }

  // Dynamic Project Routes (.mdx only)
  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    const projectsDir = path.join(process.cwd(), 'content', 'projects');
    if (fs.existsSync(projectsDir)) {
      const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith('.mdx'));
      projectRoutes = files.map((filename) => ({
        url: `${baseUrl}/projects/${filename.replace(/\.mdx$/, '')}`,
        lastModified: getMdxLastModified(path.join(projectsDir, filename)),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }));
    }
  } catch (err) {
    console.error('Sitemap projects error:', err);
  }

  return [...staticRoutes, ...blogRoutes, ...projectRoutes];
}
