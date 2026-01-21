# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe components in a chat interface, and Claude generates React code that renders in real-time. Components are stored in a virtual file system (no disk writes) and can be persisted to a database for registered users.

## Development Commands

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run all tests with Vitest
npm run setup        # Install deps, generate Prisma client, run migrations
npm run db:reset     # Reset database with fresh migrations
```

To run a single test file:
```bash
npx vitest run src/lib/__tests__/file-system.test.ts
```

## Architecture

### Tech Stack
- **Frontend**: React 19, Next.js 15 (App Router), Tailwind CSS v4, shadcn/ui, Monaco Editor
- **Backend**: Next.js Server Actions & API Routes, Prisma ORM with SQLite
- **AI**: Anthropic Claude via Vercel AI SDK (`@ai-sdk/anthropic`, `ai`)
- **Auth**: JWT sessions (7-day expiry), bcrypt password hashing
- **Testing**: Vitest with React Testing Library

### Key Directory Structure

```
/src
├── /app                    # Next.js App Router
│   ├── /api/chat/route.ts  # Streaming chat endpoint for AI generation
│   ├── /[projectId]        # Dynamic project routes (auth required)
│   └── main-content.tsx    # Main UI layout (chat, editor, preview panels)
├── /components
│   ├── /auth               # SignIn, SignUp forms
│   ├── /chat               # ChatInterface, MessageList, MessageInput
│   ├── /editor             # CodeEditor (Monaco), FileTree
│   ├── /preview            # PreviewFrame (live React rendering)
│   └── /ui                 # shadcn/ui components
├── /lib
│   ├── /contexts           # FileSystemContext, ChatContext (state management)
│   ├── /tools              # AI tools: str-replace.ts, file-manager.ts
│   ├── /prompts            # AI system prompts (generation.tsx)
│   ├── /transform          # JSX transformation for preview
│   ├── file-system.ts      # VirtualFileSystem class
│   ├── provider.ts         # LLM provider (Claude or mock fallback)
│   └── auth.ts             # JWT session management
├── /actions                # Server Actions (signUp, signIn, CRUD for projects)
└── /hooks                  # Custom hooks (use-auth.ts)
```

### Core Concepts

**Virtual File System**: All file operations happen in-memory via the `VirtualFileSystem` class. No actual disk I/O occurs. The file tree is serialized to JSON for database storage.

**AI Tool Integration**: The chat API exposes two tools to Claude:
- `str_replace_editor`: Create, view, edit, or insert into files
- `file_manager`: Rename or delete files

**Preview Rendering**: Babel Standalone transforms JSX in the browser. The preview iframe loads transformed code with an auto-generated import map for module resolution.

**Mock Provider**: When `ANTHROPIC_API_KEY` is not set, a mock provider generates sample components for development/testing.

### Path Alias

TypeScript path alias `@/*` maps to `./src/*`. Use `@/components`, `@/lib`, etc.

## Database Schema

```prisma
model User {
  id, email (unique), password (hashed), projects[], timestamps
}

model Project {
  id, name, userId?, messages (JSON), data (JSON - virtual FS), timestamps
}
```

## Environment

- `.env` - Set `ANTHROPIC_API_KEY` for Claude API access (optional, falls back to mock)
