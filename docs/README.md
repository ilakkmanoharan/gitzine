# Compile Mindset Magazine

A dynamic, magazine-style web app built with Next.js that fetches and displays blog content from a GitHub repository in a flipbook layout. Supports weekly/monthly/custom filtering of content based on creation dates.

## Features
- Fetches Markdown blogs from a specified GitHub repo.
- Categories based on folder structure.
- Magazine layout with turnable pages using `react-pageflip`.
- Beautiful fonts (Playfair Display, Lora) and colorful styling.
- Image support in blogs (relative paths resolved to GitHub raw URLs).
- Configurable mode: weekly (previous week), monthly (previous month), custom (specific files).
- Featured highlights on cover.
- Contents pages with page numbers.

## Prerequisites
- Node.js >= 18
- GitHub Personal Access Token (optional, for higher API limits) – add to `.env.local` as `GITHUB_TOKEN=your-token`.

## Setup
1. Clone the repo
2. Install dependencies: `npm install`
3. Update `lib/config.ts` with your GitHub repo URL, mode, etc.
4. Run locally: `npm run dev` – visit http://localhost:3000

## Configuration
Edit `lib/config.ts`:
- `repoUrl`: Your GitHub repo (e.g., 'https://github.com/username/repo')
- `mode`: 'weekly', 'monthly', or 'custom'
- `customFiles`: Array of file paths for custom mode
- `featured`: Array of file paths for highlights

## Deployment
- Push to GitHub.
- Deploy to Vercel: Import repo, add env vars if needed, deploy.

## Dependencies
- Next.js
- Tailwind CSS
- react-pageflip
- marked
- date-fns
- @octokit/core

## License
MIT