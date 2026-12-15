import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const username = process.env.GITHUB_USERNAME || 'felichpehagasaginting-code';
    const token = process.env.GITHUB_TOKEN;

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
    };
    if (token) {
      headers['Authorization'] = `token ${token}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
      { headers, signal: AbortSignal.timeout(10_000), next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      throw new Error(`GitHub API responded with status: ${response.status}`);
    }

    const repos = await response.json();
    return NextResponse.json(repos);
  } catch (error: unknown) {
    console.error('Failed to fetch GitHub repos:', error);
    return NextResponse.json({ error: 'Failed to fetch GitHub repositories' }, { status: 500 });
  }
}
