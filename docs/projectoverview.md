# Project Overview: Compile Mindset Magazine

## Introduction
This project is a Next.js-based web application that transforms Markdown blog files from a GitHub repository into an interactive, magazine-like digital publication. The app fetches content dynamically, filters it based on configurable modes (weekly, monthly, or custom), and presents it in a visually appealing flipbook format with turnable pages, elegant fonts, and colorful layouts.

## Key Components
- **Data Fetching**: Uses Octokit to interact with the GitHub API, retrieving repo tree, file contents, and commit dates to determine "creation" times.
- **Content Filtering**: 
  - Weekly: Blogs from the previous week.
  - Monthly: Blogs from the previous month.
  - Custom: Specific files listed in config.
- **Layout and Styling**:
  - Flipbook using `react-pageflip`.
  - Fonts: Playfair Display (titles), Lora (body).
  - Pages: Cover with title and highlights, contents (categories/blogs with page nums), article pages.
  - Image Support: Relative images in Markdown are resolved to full GitHub raw URLs via custom Marked renderer.
- **Config**: Centralized in `lib/config.ts` for repo URL, title, mode, custom files, featured blogs.

## Architecture
- **app/**: Core pages and layout.
- **components/**: Magazine component for flipbook rendering.
- **lib/**: Config and utils for data fetching/processing.
- Server-side rendering for data fetch in `page.tsx`.

## Limitations
- Assumes public repo (or token for private).
- Creation date via oldest commit (may not be exact "creation").
- Long articles scroll within pages.
- Fixed 2 contents pages (adjust code for more).
- GitHub API rate limits: Use token for production.

## Future Enhancements
- Auto-split long articles across pages.
- Support for embedded videos or other media.
- User authentication for private repos.
- Caching for faster loads.

## Tech Stack
- Framework: Next.js (App Router)
- Styling: Tailwind CSS, Custom CSS
- Markdown: Marked
- Flipbook: react-pageflip
- API: Octokit, date-fns
- Deployment: Vercel recommended