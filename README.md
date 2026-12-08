# Website Agent Instruction Pack

This package contains the repository instructions and the Main Agent/specialist agent instruction files.

## Agent modes

The Main Agent file uses `mode: primary`. Each specialist uses `mode: subagent` in YAML front matter. The root `AGENTS.md` remains the repository-wide instruction entry point and is not a separate agent definition.

## Files

- `AGENTS.md` — repository-wide entry point and rules.
- `.agents/agent.md` — Main Agent orchestration, authority, approvals, quality gates, and release control.
- `.agents/Agents/frontend/AGENT.md` — frontend design, component sourcing, animation selection, implementation, and handoff.
- `.agents/Agents/backend/AGENT.md` — Node/Express and Python/FastAPI backend engineering, business logic, API design, and security.
- `.agents/Agents/database/AGENT.md` — PostgreSQL, MySQL, MongoDB, Prisma, SQL, relationships, constraints, indexing, and migrations.
- `.agents/Agents/Testing/AGENT.md` — Playwright, agent-browser, Beautiful Soup, functional/regression/API/security testing, defect reporting, and retesting.

## Skill folders

The instruction files reference the skill folders shown in the supplied project screenshots. Keep the installed skill contents in their existing locations; this package intentionally does not fabricate or replace those skill definitions.

Main skills: `.agents/skills/`

Specialist skills:
- `.agents/Agents/frontend/skills/`
- `.agents/Agents/backend/skills/`
- `.agents/Agents/database/skills/`
- `.agents/Agents/Testing/skills/`

## Install

Copy the `AGENTS.md`, `README.md`, and `.agents/` directory into the root of the website repository. Preserve the exact folder casing, especially `.agents/Agents/Testing/`.
