# AI Coding Tools & Agent Workflows — Research Notes

> **Created:** April 1, 2026
> **Purpose:** Curated collection of videos, articles, X posts, and documentation on AI-powered coding agents, skills, and workflows.

---

## YouTube Videos

### 1. Cursor AI Agents Work Like 10 Developers (Cursor VP Live Demo)
- **URL:** https://www.youtube.com/watch?v=8QN23ZThdRY
- **Creator:** Greg Isenberg (feat. Lee Robinson, VP of Developer Experience at Cursor)
- **Published:** Sep 2, 2025 | **Duration:** ~30 min | **Views:** 175K
- **Description:** Lee Robinson shares practical tips for maximizing productivity with Cursor's AI coding tools — structuring prompts, creating custom commands, and leveraging agents for bug fixes and code reviews.
- **Key Takeaways:**
  - Create new chats for each task — context window matters; 80-90% context = quality drops
  - Tag files explicitly in prompts for focused agent work
  - Set up linters & tests so agents can self-correct automatically
  - Create custom rules (banned jargon, voice guidelines) and custom commands (/code-review)
  - BugBot for automated PR reviews — Linear uses it for zero-bug policy
  - CLI/headless mode lets you trigger agents from Slack or CI/CD
- **Notes:**
  - _Add your personal notes here_

---

### 2. Paperclip: Hire AI Agents Like Employees (Live Demo)
- **URL:** https://www.youtube.com/watch?v=C3-4llQYT8o
- **Creator:** Greg Isenberg (feat. Dotta, co-founder of Paperclip)
- **Published:** Mar 26, 2026 | **Duration:** ~47 min | **Views:** 181K
- **Description:** Live demo spinning up a full AI-agent company inside Paperclip — hiring a CEO, founding engineer, QA agent, video editor, and content strategist. Covers agent configuration, memory systems, skill installation, and the "Memento Man" mental model.
- **Key Takeaways:**
  - Paperclip is a bring-your-own-bot orchestrator (Claude Code, Codex, OpenCode, OpenRouter)
  - AI agents are "Memento Man" — capable but zero memory; need heartbeat checklists & persona prompts
  - Encode your own taste/values into agent skills and brand guides — AI can't know what you want
  - Engineer-to-QA review loops > one-shotting entire projects
  - Tracks every token spent and task completed
  - Importable/shareable company templates for "aqua-hiring" proven agent teams
- **Notes:**
  - _Add your personal notes here_

---

### 3. How Stripe Deploys 1,300 AI-Written PRs Per Week
- **URL:** https://www.youtube.com/watch?v=o5Mi5SYSDnY
- **Creator:** How I AI / Claire Vo (feat. Steve Kaliski, Stripe)
- **Published:** Mar 25, 2026 | **Duration:** ~42 min | **Views:** 5.5K
- **Description:** Steve Kaliski demos Stripe's internal "minions" — AI coding agents that ship ~1,300 PRs/week. Covers Slack-activated workflows, cloud dev environments for parallel agents, and machine-to-machine payments.
- **Key Takeaways:**
  - "Minions" activated from Slack via emoji reaction → cloud dev env → PR
  - Good developer experience for humans = better outcomes for agents
  - Cloud development environments unlock multi-threaded AI engineering
  - Stripe chose Goose as their agent harness
  - Non-engineers at Stripe are now using minions to ship code
  - Machine payment protocol lets agents transact autonomously with third-party services
- **Notes:**
  - _Add your personal notes here_

---

### 4. How I Use Claude Code (Meta Staff Engineer Tips)
- **URL:** https://www.youtube.com/watch?v=mZzhfPle9QU
- **Creator:** John Kim
- **Published:** ~Feb 2026 | **Duration:** ~46 min | **Views:** 342K
- **Description:** A Meta staff engineer shares practical workflows and tips for using Claude Code effectively in large-scale engineering work.
- **Key Takeaways:**
  - _Add your notes after watching_
- **Notes:**
  - _Add your personal notes here_

---

### 5. The Build System: Multi-Agent Workflows with Micah Villmow (IFM)
- **URL:** https://www.youtube.com/watch?v=JCN2RLlXKG0
- **Creator:** (conference/podcast)
- **Published:** Recent | **Duration:** TBD
- **Description:** Research engineer at IFM discusses multi-agent workflow patterns and build system design for AI agents.
- **Key Takeaways:**
  - _Add your notes after watching_
- **Notes:**
  - _Add your personal notes here_

---

### 6. Notion's CEO on If AI Is Really Killing Software Companies
- **URL:** https://www.youtube.com/watch?v=vR39zcMWY0I
- **Creator:** (interview)
- **Published:** Recent
- **Description:** Notion CEO discusses the impact of AI on software companies and whether AI is disrupting traditional SaaS business models.
- **Key Takeaways:**
  - _Add your notes after watching_
- **Notes:**
  - _Add your personal notes here_

---

### 7. Don't Build Agents, Build Skills Instead — Barry Zhang & Mahesh Murag, Anthropic
- **URL:** https://www.youtube.com/watch?v=CEvIs9y1uog
- **Creator:** AI Engineer (conference talk)
- **Published:** ~Jan 2026 | **Views:** 1M+
- **Description:** Anthropic engineers argue that composable skills are more effective than monolithic agents. Foundational talk for the Claude skills architecture.
- **Key Takeaways:**
  - _Add your notes after watching_
- **Notes:**
  - _Add your personal notes here_

---

## X (Twitter) Posts

### 8. Thariq — "Lessons from Building Claude Code: How We Use Skills"
- **URL:** https://x.com/trq212/status/2033949937936085378
- **Author:** @trq212 (Thariq)
- **Description:** Thread on how the Claude Code team internally uses skills — practical patterns and lessons learned from building the skills system.
- **Notes:**
  - _Add your personal notes here_

---

### 9. Thariq — "Lessons from Building Claude Code: Seeing like an Agent"
- **URL:** https://x.com/trq212/status/2027463795355095314
- **Author:** @trq212 (Thariq)
- **Description:** Thread on agent perception patterns — how Claude Code "sees" code, context, and projects from an agent-first perspective.
- **Notes:**
  - _Add your personal notes here_

---

### 10. hoeem — "I want to become a Claude architect (full course)"
- **URL:** https://x.com/hooeem/status/2033198345045336559
- **Author:** @hooeem
- **Description:** Post/thread outlining a comprehensive path to mastering Claude architecture — skills, workflows, and system design.
- **Notes:**
  - _Add your personal notes here_

---

### 11. Lydia Hallie — "context: fork for isolated subagent skills"
- **URL:** https://x.com/lydiahallie/status/2033603164398883042
- **Author:** @lydiahallie (Lydia Hallie)
- **Description:** Technical tip — adding `context: fork` runs a skill in an isolated subagent with a fresh context window. The `agent` field lets you set the subagent type. Main context only sees final result, not intermediate tool calls.
- **Notes:**
  - _Add your personal notes here_

---

## Claude / Anthropic Documentation & Blog Posts

### 12. Extend Claude with Skills — Claude Code Docs
- **URL:** https://code.claude.com/docs/en/skills
- **Type:** Official Documentation
- **Description:** Technical documentation on how to extend Claude Code's capabilities using the skills system — creating, configuring, and deploying custom skills.
- **Notes:**
  - _Add your personal notes here_

---

### 13. Introducing Agent Skills — Claude Blog
- **URL:** https://claude.com/blog/skills
- **Type:** Blog Post / Announcement
- **Description:** Anthropic's official introduction of the agent skills feature — what it is, why it matters, and how to get started.
- **Notes:**
  - _Add your personal notes here_

---

### 14. Code Review for Claude Code — Claude Blog
- **URL:** https://claude.com/blog/code-review
- **Type:** Blog Post
- **Description:** Guide on using Claude Code for automated code review workflows — integrating AI review into your development pipeline.
- **Notes:**
  - _Add your personal notes here_

---

## Cursor Documentation & Blog Posts

### 15. Rules — Cursor Docs
- **URL:** https://cursor.com/docs/rules
- **Type:** Official Documentation
- **Description:** Documentation on Cursor's rules system — how to configure custom rules that shape agent behavior, coding standards, and project-specific constraints.
- **Notes:**
  - _Add your personal notes here_

---

### 16. Working with Agents — Cursor Learn
- **URL:** https://cursor.com/learn/working-with-agents
- **Type:** Learning Guide
- **Description:** Cursor's guide on effectively working with AI agents — prompting strategies, workflow patterns, and best practices.
- **Notes:**
  - _Add your personal notes here_

---

### 17. Securing Our Codebase with Autonomous Agents — Cursor Blog
- **URL:** https://cursor.com/blog/security-agents
- **Type:** Blog Post
- **Description:** How Cursor uses autonomous agents for codebase security — detecting vulnerabilities, enforcing security policies, and automated remediation.
- **Notes:**
  - _Add your personal notes here_

---

### 18. Training Composer for Longer Horizons (Self-Summarization) — Cursor Blog
- **URL:** https://cursor.com/blog/self-summarization
- **Type:** Blog Post / Technical
- **Description:** Technical deep-dive on how Cursor trains its Composer model for longer context horizons using self-summarization techniques.
- **Notes:**
  - _Add your personal notes here_

---

## GitHub Repositories & Commits

### 19. awesome-cursorrules — PatrickJS
- **URL:** https://github.com/PatrickJS/awesome-cursorrules
- **Type:** GitHub Repository
- **Description:** Curated collection of configuration files that enhance the Cursor AI editor experience with custom rules and behaviors. Community-maintained repo of cursor rules examples.
- **Notes:**
  - _Add your personal notes here_

---

### 20. Add 13 Skills Inspired by oh-my-opencode — ArabelaTso/Skills-4-SE
- **URL:** https://github.com/ArabelaTso/Skills-4-SE/commit/75466b0956be98c93e91c007cc9f07a9bfb0cf35
- **Type:** GitHub Commit
- **Description:** Commit adding 13 new skills to the Skills-4-SE repository, inspired by the oh-my-opencode project. Good reference for skill design patterns.
- **Notes:**
  - _Add your personal notes here_

---

## Quick Reference — Themes & Tags

| # | Resource | Tags |
|---|----------|------|
| 1 | Cursor VP Live Demo | `cursor` `agents` `rules` `CLI` `BugBot` |
| 2 | Paperclip Demo | `orchestration` `multi-agent` `skills` `memory` |
| 3 | Stripe Minions | `enterprise` `CI/CD` `cloud-dev` `Goose` `machine-payments` |
| 4 | Claude Code (Meta Tips) | `claude-code` `workflows` `enterprise` |
| 5 | Multi-Agent Workflows (IFM) | `multi-agent` `build-system` `research` |
| 6 | Notion CEO on AI | `strategy` `SaaS` `industry-trends` |
| 7 | Build Skills Not Agents | `skills` `anthropic` `architecture` |
| 8 | Thariq: How We Use Skills | `skills` `claude-code` `internal-patterns` |
| 9 | Thariq: Seeing Like an Agent | `agent-perception` `claude-code` |
| 10 | Claude Architect Course | `learning-path` `claude` `architecture` |
| 11 | Lydia Hallie: context fork | `skills` `subagent` `context-management` |
| 12 | Claude Skills Docs | `documentation` `skills` `claude-code` |
| 13 | Introducing Agent Skills | `announcement` `skills` `claude` |
| 14 | Code Review for Claude Code | `code-review` `automation` `claude-code` |
| 15 | Cursor Rules Docs | `documentation` `rules` `cursor` |
| 16 | Working with Agents (Cursor) | `documentation` `agents` `cursor` |
| 17 | Securing Codebase (Cursor) | `security` `autonomous-agents` `cursor` |
| 18 | Self-Summarization (Cursor) | `training` `context-window` `cursor` |
| 19 | awesome-cursorrules | `repo` `rules` `community` `cursor` |
| 20 | Skills-4-SE Commit | `repo` `skills` `patterns` |
