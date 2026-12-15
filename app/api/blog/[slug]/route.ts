import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { isSafeSlug } from '@/lib/api-utils';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!isSafeSlug(slug)) {
      return NextResponse.json({ error: 'Invalid post slug' }, { status: 400 });
    }

    const blogDir = path.resolve(process.cwd(), 'content', 'blog');
    const filePath = path.resolve(blogDir, `${slug}.mdx`);
    if (!filePath.startsWith(blogDir + path.sep)) {
      return NextResponse.json({ error: 'Invalid post path' }, { status: 400 });
    }

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const { data: frontMatter, content } = matter(fileContent);

    return NextResponse.json({ frontMatter, content });
  } catch (error) {
    console.error('Blog API error:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}
