# RepoLens: AI Codebase Intelligence Assistant

RepoLens is a full-stack RAG application for developer onboarding. Paste a public GitHub repository URL, index its source code and documentation, and ask natural-language questions with citations to exact files and line ranges.

## Features

- Public GitHub repository indexing with optional token authentication
- Intelligent Markdown and line-window chunking with accurate line ranges
- OpenAI `text-embedding-3-small` embeddings and Supabase pgvector retrieval
- Streaming grounded answers using the Vercel AI SDK
- File and line-range citation cards linked to GitHub
- Incremental re-indexing using file content hashes
- Supabase email/password auth, private workspaces, and complete RLS policies
- Repository dashboard, status/progress UI, file search, chat history, and error states

## Screenshots

Add screenshots after running locally:

- `docs/landing.png`
- `docs/dashboard.png`
- `docs/repository-chat.png`

## Tech Stack

Next.js App Router, TypeScript, Tailwind CSS, shadcn-style UI primitives, Supabase Auth/Postgres/pgvector, OpenAI, Vercel AI SDK, Zod, React Hook Form, and GitHub REST/raw content APIs.

## Architecture

```mermaid
flowchart LR
  Browser --> Next[Next.js App Router]
  Next --> Auth[Supabase Auth + RLS]
  Next --> GitHub[GitHub API]
  GitHub --> Chunker[Filter + chunk + hash]
  Chunker --> Embeddings[OpenAI embeddings]
  Embeddings --> Vector[(Supabase pgvector)]
  Browser --> Chat[Streaming chat API]
  Chat --> Vector
  Chat --> Model[OpenAI chat model]
  Model --> Browser
```

## Local Setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, create an account, and index a public repository such as `https://github.com/openai/openai-node`.

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key used with RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for indexing writes |
| `OPENAI_API_KEY` | Server-only embeddings and chat key |
| `OPENAI_CHAT_MODEL` | Chat model, defaults to `gpt-4o-mini` |
| `OPENAI_EMBEDDING_MODEL` | Embedding model, defaults to `text-embedding-3-small` |
| `GITHUB_TOKEN` | Optional; raises GitHub API rate limits |
| `NEXT_PUBLIC_APP_URL` | Local/deployed app URL |

Never expose `SUPABASE_SERVICE_ROLE_KEY` or `OPENAI_API_KEY` to the browser.

## Supabase Migration

Run the migration once in the Supabase SQL editor. It enables pgvector, creates all tables and indexes, installs the `match_code_chunks` RPC, creates a profile trigger, and enables ownership-based RLS policies.

## How RAG Works

RepoLens filters a repository tree to 300 supported files at most and skips binary, generated, minified, lock, build, and oversized files. It chunks files while preserving line numbers, embeds changed chunks in batches, and stores vectors in Supabase. Each question is embedded and matched against the top eight chunks. The chat model receives only those chunks as untrusted reference context and must say when the answer is not present.

## Testing

```bash
npm test
npm run lint
npm run build
```

Unit tests cover GitHub URL parsing, file filtering, language detection, and chunk line ranges.

## Seed / Demo

No fake core data is used. For a demo, sign up and index a real small public repository. A GitHub token is strongly recommended to avoid unauthenticated rate limits.

## Limitations

- Public repositories only
- Indexing runs in a request and is intended for small-to-medium repositories; production scale should use a durable job queue
- Maximum 300 files and 200KB per file
- Line-window code chunking is pragmatic rather than full AST parsing
- Re-indexing preserves unchanged files but does not yet expose commit history or branch switching
- Chat currently displays citations from saved completed answers; citations for the actively streaming answer appear after refresh

## Future Improvements

Durable background jobs, private repository OAuth, AST-aware chunking, symbol graphs, multi-repository workspaces, commit-diff indexing, citation streaming, and team sharing.

## Portfolio Note

This project demonstrates RAG, vector search, embeddings, GitHub API integration, code chunking, citation-grounded generation, Supabase auth/RLS, and production-style full-stack engineering.
