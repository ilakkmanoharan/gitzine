import { Octokit } from '@octokit/core';
import { config } from './config';
import { parseISO, subWeeks, startOfWeek, endOfWeek, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Buffer } from 'buffer';

interface Blog {
  title: string;
  content: string;
  category: string;
  path: string;
}

export async function fetchMagazineData(): Promise<{
  title: string;
  blogs: Blog[];
  featured: string[];
}> {
  const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

  const url = new URL(config.repoUrl);
  const [, owner, repo] = url.pathname.split('/');

  // Get repo tree
  const { data: treeData } = await octokit.request('GET /repos/{owner}/{repo}/git/trees/{tree_sha}', {
    owner,
    repo,
    tree_sha: 'main', // Assume main branch; change if needed
    recursive: '1',
  });

  interface TreeItem {
    path: string;
    type: string;
    sha?: string;
    size?: number;
    url?: string;
    mode?: string;
  }

  const mdFiles = treeData.tree.filter((item: TreeItem) => item.path.endsWith('.md') && item.type === 'blob');

  // Filter files based on mode
  const selectedPaths: string[] = [];
  const currentDate = new Date(); // Use current date; for testing, can hardcode

  for (const file of mdFiles) {
    const path = file.path;

    // Get creation date (oldest commit date)
    const { headers, data: commits } = await octokit.request('GET /repos/{owner}/{repo}/commits', {
      owner,
      repo,
      path,
      per_page: 1,
    });

    let creationDate: Date = new Date(0); // Default to epoch if not found
    const linkHeader = headers.link;
    if (linkHeader && linkHeader.includes('rel="last"')) {
      const lastPageMatch = linkHeader.match(/page=(\d+)>; rel="last"/);
      const lastPage = lastPageMatch ? parseInt(lastPageMatch[1], 10) : 1;
      const { data: oldestCommit } = await octokit.request('GET /repos/{owner}/{repo}/commits', {
        owner,
        repo,
        path,
        per_page: 1,
        page: lastPage,
      });
      const oldestCommitDate = oldestCommit[0]?.commit?.author?.date;
      creationDate = oldestCommitDate ? parseISO(oldestCommitDate) : creationDate;
    } else {
      const commitDate = commits[0]?.commit?.author?.date;
      creationDate = commitDate ? parseISO(commitDate) : creationDate;
    }

    let include = false;
    if (config.mode === 'custom') {
      include = config.customFiles.includes(path);
    } else if (config.mode === 'weekly') {
      const prevWeekStart = startOfWeek(subWeeks(currentDate, 1));
      const prevWeekEnd = endOfWeek(subWeeks(currentDate, 1));
      include = isWithinInterval(creationDate, { start: prevWeekStart, end: prevWeekEnd });
    } else if (config.mode === 'monthly') {
      const prevMonthStart = startOfMonth(subMonths(currentDate, 1));
      const prevMonthEnd = endOfMonth(subMonths(currentDate, 1));
      include = isWithinInterval(creationDate, { start: prevMonthStart, end: prevMonthEnd });
    }

    if (include) selectedPaths.push(path);
  }

  // Fetch content for selected files
  const blogs: Blog[] = [];
  for (const path of selectedPaths) {
    const { data: contentData } = await octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
      owner,
      repo,
      path,
    });
    let content = '';
    if (Array.isArray(contentData)) {
      // If it's a directory, skip or handle accordingly
      continue;
    } else if ('content' in contentData && typeof contentData.content === 'string') {
      content = Buffer.from(contentData.content, 'base64').toString('utf-8');
    }

    // Extract title from first # heading
    const titleMatch = content.match(/^# (.*)/m);
    const title = titleMatch ? titleMatch[1].trim() : path.split('/').pop()?.replace('.md', '') || 'Untitled';

    const category = path.split('/').slice(0, -1).join('/');

    blogs.push({ title, content, category, path });
  }

  return {
    title: config.title,
    blogs,
    featured: config.featured,
  };
}