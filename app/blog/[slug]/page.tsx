import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import PageTransition from '@/components/PageTransition';
import Link from 'next/link';
import BlogViewCounterWrapper from '@/components/BlogViewCounterWrapper';
import BlogLikeButton from '@/components/BlogLikeButton';
import { absoluteUrl, createMetadata } from '@/lib/seo';
import { isSafeSlug } from '@/lib/api-utils';
import { getPosts, urlFor } from '@/lib/sanity';
import { 
  MdxH1, MdxH2, MdxH3, MdxP, MdxUl, MdxLi, 
  MdxA, MdxStrong, MdxBlockquote, MdxCode, MdxPre,
  FadeIn, TimelineItem, HighlightBox, Reveal 
} from '@/components/MDXComponents';
import BlogAudioReader from '@/components/blog/BlogAudioReader';
import BlogShareBar from '@/components/blog/BlogShareBar';
import FelichAvatar from '@/components/FelichAvatar';

const componentsMap = {
  h1: MdxH1,
  h2: MdxH2,
  h3: MdxH3,
  p: MdxP,
  ul: MdxUl,
  li: MdxLi,
  a: MdxA,
  strong: MdxStrong,
  blockquote: MdxBlockquote,
  code: MdxCode,
  pre: MdxPre,
  FadeIn,
  TimelineItem,
  HighlightBox,
  Reveal
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost({ slug });
  if (!post) {
    return createMetadata({ title: 'Post Not Found', path: `/blog/${slug}`, noIndex: true });
  }
  return createMetadata({
    title: post.frontMatter.title,
    description: post.frontMatter.description,
    path: `/blog/${slug}`,
    image: post.frontMatter.image,
    type: 'article',
    publishedTime: post.frontMatter.date,
    tags: post.frontMatter.topics,
  });
}

export async function generateStaticParams() {
  const blogDir = path.join(process.cwd(), 'content', 'blog');
  if (!fs.existsSync(blogDir)) return [];
  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith('.mdx'));
  return files.map((filename) => ({
    slug: filename.replace(/\.mdx$/, ''),
  }));
}

interface BlogFrontMatter {
  title?: string;
  description?: string;
  date?: string;
  updated?: string;
  image?: string;
  topics?: string[];
}

async function getPost({ slug }: { slug: string }): Promise<{ frontMatter: BlogFrontMatter; content: string } | null> {
  if (!isSafeSlug(slug)) return null;

  const blogDir = path.resolve(process.cwd(), 'content', 'blog');
  const filePath = path.resolve(blogDir, `${slug}.mdx`);
  if (!filePath.startsWith(blogDir + path.sep)) return null;

  if (fs.existsSync(filePath)) {
    const markdownFile = fs.readFileSync(filePath, 'utf-8');
    const { data: frontMatter, content } = matter(markdownFile);
    return { frontMatter, content };
  }

  if (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    try {
      const remotePosts = await getPosts();
      const match = remotePosts.find((p: { slug?: string }) => p.slug === slug);
      if (match) {
        const image = match.mainImage ? urlFor(match.mainImage).width(1200).url() : undefined;
        return {
          frontMatter: {
            title: match.title,
            date: match.date,
            description: match.description,
            topics: match.topics,
            image,
          },
          content: match.description || '',
        };
      }
    } catch (err) {
      console.error('Sanity fallback error for post:', err);
    }
  }

  return null;
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost({ slug });
  if (!post) {
    notFound();
  }
  const { frontMatter, content } = post;
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: frontMatter.title,
    description: frontMatter.description,
    image: frontMatter.image ? absoluteUrl(frontMatter.image) : undefined,
    datePublished: frontMatter.date,
    dateModified: frontMatter.updated ?? frontMatter.date,
    author: {
      '@type': 'Person',
      name: 'Felich',
      url: 'https://felich.dev',
    },
    mainEntityOfPage: absoluteUrl(`/blog/${slug}`),
  };

  return (
    <PageTransition>
      <script
        id={`blog-post-json-ld-${slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <article className="max-w-4xl mx-auto py-12 px-6">
        <div className="mb-12">
          <Link 
            href="/blog" 
            className="group inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest text-[var(--text-muted)] hover:text-primary transition-colors"
          >
            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Archive
          </Link>
        </div>
        
        <header className="mb-12">
          <h1 className="text-4xl md:text-6xl font-black mb-8 leading-[1.1] tracking-tighter">
            {frontMatter.title}
          </h1>
          
          <div className="flex items-center flex-wrap gap-6 text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-8">
            {frontMatter.date && (
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-primary" />
                {new Date(frontMatter.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            )}
            <BlogViewCounterWrapper slug={slug} />
            <div className="flex gap-2">
              {frontMatter.topics?.map((topic: string) => (
                <span key={topic} className="px-3 py-1 bg-[var(--bg-muted)] rounded-full border border-[var(--border-default)]">
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {frontMatter.image && (
            <div className="relative w-full aspect-video rounded-[2.5rem] overflow-hidden shadow-2xl border border-[var(--border-default)] mb-8">
              <Image
                src={frontMatter.image}
                alt={`${frontMatter.title} cover image`}
                fill
                sizes="(max-width: 1024px) 100vw, 56rem"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          )}

          <BlogAudioReader title={frontMatter.title ?? slug} />
        </header>

        <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-p:text-lg prose-p:leading-relaxed prose-blockquote:border-primary prose-blockquote:bg-primary/5 prose-blockquote:py-1 prose-blockquote:rounded-r-2xl">
          <MDXRemote source={content} components={componentsMap} />
        </div>

        <BlogShareBar title={frontMatter.title ?? slug} slug={slug} />

        <BlogLikeButton slug={slug} />

        <footer className="mt-24 pt-12 border-t border-[var(--border-default)]">
          <div className="flex flex-col items-center text-center p-12 rounded-[3rem] bg-[var(--bg-muted)] border border-[var(--border-default)]">
             <div className="w-20 h-20 mb-6 flex items-center justify-center">
                <FelichAvatar size={80} showBadge={true} />
             </div>
             <h3 className="text-2xl font-black mb-2">Thanks for reading.</h3>

             <p className="text-[var(--text-muted)] max-w-sm mb-8 font-medium">
               I write about building premium digital experiences and exploring the frontiers of AI.
             </p>
             <Link href="/contact" className="px-8 py-3 rounded-full bg-primary text-[var(--brand-contrast)] font-black uppercase tracking-widest shadow-lg shadow-primary/25 hover:scale-105 transition-transform active:scale-95">
                Let&apos;s Connect
             </Link>
          </div>
        </footer>
      </article>
    </PageTransition>
  );
}
