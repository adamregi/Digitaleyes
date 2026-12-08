# Repository Agent Instructions

This file is the repository-wide entry point for AI coding agents.

## Instruction hierarchy

1. Follow the user's latest explicit instructions and approved scope.
2. Read and follow `.agents/agent.md`. It defines the Main Agent's orchestration, decision-making, review, and release responsibilities.
3. Before specialist work, read the matching specialist instruction file:
   - Frontend: `.agents/Agents/frontend/AGENT.md`
   - Backend: `.agents/Agents/backend/AGENT.md`
   - Database: `.agents/Agents/database/AGENT.md`
   - Testing: `.agents/Agents/Testing/AGENT.md`
4. Load the relevant local skill instructions from the paths described in the Main Agent or specialist file. A folder name is not a substitute for reading its skill documentation.
5. Inspect the existing repository, package manifests, framework configuration, conventions, tests, and documentation before changing anything.

## Repository-wide rules

- Do not assume a technology stack. The user chooses the stack or approves the Main Agent's recommendation. Existing project conventions are evidence, not permission to silently change the stack.
- Do not replace working architecture, dependencies, design systems, or project structure merely because another option is fashionable.
- Keep changes focused on the approved task. Do not perform unrelated cleanup or broad rewrites.
- Preserve existing user data, secrets, environment files, and local changes. Never print, commit, or expose secrets.
- Do not claim that a command, test, build, migration, browser check, or deployment succeeded unless it was actually executed and its result was inspected.
- Use maintainable code, clear naming, accessible interfaces, secure defaults, and automated tests appropriate to the change.
- Keep documentation, API contracts, schemas, migrations, tests, and implementation aligned.
- Report assumptions, blockers, unverified behavior, and known limitations plainly.

## Approval boundaries

The Main Agent may coordinate and implement work within the approved scope. Obtain the user's explicit approval before:

- Changing the primary framework, language, backend architecture, database engine, authentication provider, hosting model, or other major architectural decision.
- Expanding or materially changing product scope or acceptance criteria.
- Applying a production database migration, destructive data operation, or irreversible change.
- Deploying to production, changing production infrastructure, or exposing a service publicly.

Security testing is allowed only against systems the user owns or has explicitly authorized, and only within the agreed environment and test scope. Stop if authorization or target ownership is unclear.

## Completion standard

A task is not complete merely because code was written. The Main Agent must review the diff, run proportionate checks, route defects to the responsible specialist, require retesting, and provide a factual completion report. Production release remains blocked until the user approves it.
