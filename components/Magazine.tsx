/*
'use client';

import React, { forwardRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { marked, Tokens } from 'marked';
import { config } from '@/lib/config'; // Import config for repo details

interface Blog {
  title: string;
  content: string;
  category: string;
  path: string;
}

interface MagazineData {
  title: string;
  blogs: Blog[];
  featured: string[];
}

// ---- Extract owner, repo, branch from config.repoUrl ----
const url = new URL(config.repoUrl);
const [, owner, repo] = url.pathname.split('/');
const branch = 'main'; // Change if needed

// ---- Custom Renderer ----
const renderer = new marked.Renderer();

// Preserve original renderers
const originalImageRenderer = renderer.image?.bind(renderer);
const originalLinkRenderer = renderer.link?.bind(renderer);

// Handle relative images
renderer.image = (token: Tokens.Image) => {
  const { href, title, text, tokens, type, raw } = token;
  if (!href) return '';

  let fullHref = href;
  if (!href.startsWith('http') && !href.startsWith('data:')) {
    fullHref = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${href}`;
  }

  // Use original renderer if defined
  if (originalImageRenderer) {
    return (
      originalImageRenderer({ href: fullHref, title, text, tokens, type, raw }) ||
      `<img src="${fullHref}" alt="${text}"${title ? ` title="${title}"` : ''} />`
    );
  }

  return `<img src="${fullHref}" alt="${text}"${title ? ` title="${title}"` : ''} />`;
};

// Handle relative links
renderer.link = ({ href, title, text, tokens }: Tokens.Link) => {
  if (!href) return text;

  let fullHref = href;
  // Handle relative GitHub links (no PDF support)
  if (!href.startsWith('http') && !href.endsWith('.pdf')) {
    fullHref = `https://github.com/${owner}/${repo}/blob/${branch}/${href}`;
  }

  // Use original renderer if defined
  if (originalLinkRenderer) {
    return (
      originalLinkRenderer({ href: fullHref, title, text, tokens, type: 'link', raw: '' }) ||
      `<a href="${fullHref}"${title ? ` title="${title}"` : ''} target="_blank" rel="noopener noreferrer">${text}</a>`
    );
  }

  return `<a href="${fullHref}"${title ? ` title="${title}"` : ''} target="_blank" rel="noopener noreferrer">${text}</a>`;
};

marked.setOptions({ renderer });

// ---- Page Components ----
const PageCover = forwardRef<HTMLDivElement, { children: React.ReactNode }>((props, ref) => (
  <div className="page-cover flex flex-col items-center justify-center text-center p-10 bg-gradient-to-br from-purple-500 to-indigo-600 text-white" ref={ref}>
    {props.children}
  </div>
));
PageCover.displayName = 'PageCover';

const Page = forwardRef<HTMLDivElement, { children: React.ReactNode; number: number }>((props, ref) => (
  <div className="page bg-white p-8 shadow-lg" ref={ref}>
    <div className="page-content">
      {props.children}
      <div className="page-footer text-sm text-gray-500 mt-4 text-right">Page {props.number}</div>
    </div>
  </div>
));
Page.displayName = 'Page';

// ---- Main Magazine Component ----
export default function Magazine({ data }: { data: MagazineData }) {
  const { title, blogs, featured } = data;

  // Group blogs by category
  const categories = blogs.reduce((acc: Record<string, Blog[]>, blog) => {
    if (!acc[blog.category]) acc[blog.category] = [];
    acc[blog.category].push(blog);
    return acc;
  }, {});

  // Page numbering logic
  const contentsPages = 2;
  const articleStartPage = contentsPages + 1;

  const highlights = blogs.filter((b) => featured.includes(b.path)).map((b) => b.title);

  let currentPage = articleStartPage;
  const contentsList = Object.entries(categories).map(([cat, catBlogs]) => {
    const items = catBlogs.map((b) => {
      const pg = currentPage++;
      return { title: b.title, page: pg };
    });
    return { category: cat, items };
  });

  return (
    <HTMLFlipBook
      width={550}
      height={733}
      size="stretch"
      minWidth={315}
      maxWidth={1000}
      minHeight={420}
      maxHeight={1350}
      showCover={true}
      mobileScrollSupport={true}
      className="magazine shadow-2xl"
      flippingTime={1000}
      usePortrait={true}
      maxShadowOpacity={0.5}
      style={{}} // default empty style
      startPage={0} // start from first page
      drawShadow={true} // enable shadow
      startZIndex={0} // default z-index
      useMouseEvents={true} // enable mouse events
      clickEventForward={true} // forward click events
      // useBookShadow={true} // enable book shadow (removed, not supported)
      swipeDistance={30} // default swipe distance
      showPageCorners={true} // show page corners
      autoSize={true} // required prop
      disableFlipByClick={false} // required prop
    >
      //Cover Page
      <PageCover>
        <h1 className="text-6xl font-bold mb-4">{title}</h1>
        <h2 className="text-2xl mb-2">Highlights</h2>
        <ul className="list-disc pl-6 text-left">
          {highlights.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      </PageCover>

      //Contents Pages
      <Page number={2}>
        <h2 className="text-2xl font-bold mb-4 text-purple-700">Contents</h2>
        {contentsList.slice(0, Math.ceil(contentsList.length / 2)).map((cat, i) => (
          <div key={i} className="mb-4">
            <h3 className="text-xl font-semibold">{cat.category}</h3>
            <ul className="list-none">
              {cat.items.map((item, j) => (
                <li key={j} className="flex justify-between border-b border-gray-200">
                  <span>{item.title}</span>
                  <span className="text-gray-500">{item.page}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Page>

      <Page number={3}>
        <h2 className="text-2xl font-bold mb-4 text-purple-700">Contents (Continued)</h2>
        {contentsList.slice(Math.ceil(contentsList.length / 2)).map((cat, i) => (
          <div key={i} className="mb-4">
            <h3 className="text-xl font-semibold">{cat.category}</h3>
            <ul className="list-none">
              {cat.items.map((item, j) => (
                <li key={j} className="flex justify-between border-b border-gray-200">
                  <span>{item.title}</span>
                  <span className="text-gray-500">{item.page}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Page>

      //Article Pages
      {blogs.map((blog, index) => (
        <Page key={index} number={articleStartPage + index}>
          <h2 className="text-3xl font-bold mb-4 text-purple-700">{blog.title}</h2>
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: marked(blog.content) }}
          />
        </Page>
      ))}
    </HTMLFlipBook>
  );
}
*/

'use client';

import React, { forwardRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { marked, Tokens } from 'marked';
import { config } from '@/lib/config';

interface Blog {
  title: string;
  content: string;
  category: string;
  path: string;
}

interface MagazineData {
  title: string;
  blogs: Blog[];
  featured: string[];
}

// ---- Extract owner, repo, branch from config.repoUrl ----
const url = new URL(config.repoUrl);
const [, owner, repo] = url.pathname.split('/');
const branch = 'main'; // change if needed

// ---- Custom Renderer ----
const renderer = new marked.Renderer();

// Preserve original renderers
const originalImageRenderer = renderer.image?.bind(renderer);
const originalLinkRenderer = renderer.link?.bind(renderer);

// ---- Handle relative images ----
renderer.image = (token: Tokens.Image) => {
  const { href, title, text } = token;
  if (!href) return '';

  let fullHref = href;
  if (!href.startsWith('http') && !href.startsWith('data:')) {
    fullHref = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${href}`;
  }

  if (originalImageRenderer) {
    return (
      originalImageRenderer({ href: fullHref, title, text, tokens: [], type: 'image', raw: '' }) ||
      `<img src="${fullHref}" alt="${text}"${title ? ` title="${title}"` : ''} />`
    );
  }

  return `<img src="${fullHref}" alt="${text}"${title ? ` title="${title}"` : ''} />`;
};

// ---- Handle relative links ----
renderer.link = ({ href, title, text }: Tokens.Link) => {
  if (!href) return text;

  let fullHref = href;
  if (!href.startsWith('http') && !href.endsWith('.pdf')) {
    // Convert relative links to raw GitHub URLs
    fullHref = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${href}`;
  }

  return `<a href="${fullHref}"${title ? ` title="${title}"` : ''} target="_blank" rel="noopener noreferrer">${text}</a>`;
};

// ---- Page Components ----
const PageCover = forwardRef<HTMLDivElement, { children: React.ReactNode }>((props, ref) => (
  <div className="page-cover flex flex-col items-center justify-center text-center p-10 bg-gradient-to-br from-purple-500 to-indigo-600 text-white" ref={ref}>
    {props.children}
  </div>
));
PageCover.displayName = 'PageCover';

const Page = forwardRef<HTMLDivElement, { children: React.ReactNode; number: number }>((props, ref) => (
  <div className="page bg-white p-8 shadow-lg" ref={ref}>
    <div className="page-content">
      {props.children}
      <div className="page-footer text-sm text-gray-500 mt-4 text-right">Page {props.number}</div>
    </div>
  </div>
));
Page.displayName = 'Page';

// ---- Main Magazine Component ----
export default function Magazine({ data }: { data: MagazineData }) {
  const { title, blogs, featured } = data;

  // Group blogs by category
  const categories = blogs.reduce((acc: Record<string, Blog[]>, blog) => {
    if (!acc[blog.category]) acc[blog.category] = [];
    acc[blog.category].push(blog);
    return acc;
  }, {});

  // Page numbering logic
  const contentsPages = 2;
  const articleStartPage = contentsPages + 1;

  const highlights = blogs.filter((b) => featured.includes(b.path)).map((b) => b.title);

  let currentPage = articleStartPage;
  const contentsList = Object.entries(categories).map(([cat, catBlogs]) => {
    const items = catBlogs.map((b) => {
      const pg = currentPage++;
      return { title: b.title, page: pg };
    });
    return { category: cat, items };
  });

  return (
    <HTMLFlipBook
      width={550}
      height={733}
      size="stretch"
      minWidth={315}
      maxWidth={1000}
      minHeight={420}
      maxHeight={1350}
      showCover={true}
      mobileScrollSupport={true}
      className="magazine shadow-2xl"
      flippingTime={1000}
      usePortrait={true}
      maxShadowOpacity={0.5}
      startPage={0}
      drawShadow={true}
      useMouseEvents={true}
      clickEventForward={true}
      swipeDistance={30}
      showPageCorners={true}
      autoSize={true}
      disableFlipByClick={false}
      startZIndex={0}    // ✅ Added
      style={{}}         // ✅ Added
    >
      {/* Cover Page */}
      <PageCover>
        <h1 className="text-6xl font-bold mb-4">{title}</h1>
        <h2 className="text-2xl mb-2">Highlights</h2>
        <ul className="list-disc pl-6 text-left">
          {highlights.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
      </PageCover>

      {/* Contents Pages */}
      <Page number={2}>
        <h2 className="text-2xl font-bold mb-4 text-purple-700">Contents</h2>
        {contentsList.slice(0, Math.ceil(contentsList.length / 2)).map((cat, i) => (
          <div key={i} className="mb-4">
            <h3 className="text-xl font-semibold">{cat.category}</h3>
            <ul className="list-none">
              {cat.items.map((item, j) => (
                <li key={j} className="flex justify-between border-b border-gray-200">
                  <span>{item.title}</span>
                  <span className="text-gray-500">{item.page}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Page>

      <Page number={3}>
        <h2 className="text-2xl font-bold mb-4 text-purple-700">Contents (Continued)</h2>
        {contentsList.slice(Math.ceil(contentsList.length / 2)).map((cat, i) => (
          <div key={i} className="mb-4">
            <h3 className="text-xl font-semibold">{cat.category}</h3>
            <ul className="list-none">
              {cat.items.map((item, j) => (
                <li key={j} className="flex justify-between border-b border-gray-200">
                  <span>{item.title}</span>
                  <span className="text-gray-500">{item.page}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Page>

      {/* Article Pages */}
      {blogs.map((blog, index) => (
        <Page key={index} number={articleStartPage + index}>
          <h2 className="text-3xl font-bold mb-4 text-purple-700">{blog.title}</h2>
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: marked(blog.content, { renderer }) }}
          />
        </Page>
      ))}
    </HTMLFlipBook>
  );
}
