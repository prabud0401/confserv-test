# AI-Assisted Coding: 4 Principles for Our Team

> Distilled from a talk by a Staff Engineer at Meta, aligned with how Anthropic's own engineers use Claude Code internally.

---

## The Core Idea

The difference between engineers who get *better* with AI and those who get *worse* is **intention**. If your goal is "get the code," you're building dependence. If your goal is "get understanding," AI becomes the best mentor you've ever had.

---

## Principle 1: Conversation Before Code

**Don't start with "build me X." Start with "I want to build X — let's think through it."**

Before writing a single line, have a design conversation with the AI:

- "I'm trying to add [feature]. Before we code anything, what architecture options should we consider?"
- "What are the trade-offs between approach A and B for our scale?"
- "Search around, figure out how we typically do this in the codebase, and report back with 2–3 options. Don't start the work yet."

This is where the real learning happens — you're mapping the problem space *with* the AI, not just receiving output from it.

## Principle 2: Read Everything, Question Everything

**When AI generates code, read every line. Don't skim.**

Ask the AI to justify its decisions:

- "Why a callback here instead of useMemo?"
- "Walk me through what this regex actually does."
- "Why are you catching these specific errors?"

This feels slow but it's dramatically faster than debugging code you don't understand at 2 AM three weeks later. Whether the AI got something right or wrong, both are learning opportunities.

## Principle 3: Build a Second Brain

**After every significant AI coding session, capture what you learned.**

- Have Claude create a summary of architectural decisions made
- Update project rules/skills files so the AI retains domain context
- Build local indexes of patterns, decisions, and rationale

This solves AI coding's biggest weakness: lack of persistent domain understanding. Your rules and skills files become the institutional memory that makes every future session smarter.

## Principle 4: Use AI to Explore Codebases

**AI removes the cost of deep dives.**

Previously, deep exploration of unfamiliar code was reserved for emergencies (gnarly bugs, critical optimizations). Now you can:

- Ask AI to generate full summaries of unfamiliar modules
- Create diagrams of how systems connect
- Find optimization opportunities across the codebase
- Rabbit-hole into anything with near-zero cost

The entire codebase becomes a learning resource, not just the parts you're assigned to.

---

## The One-Liner

> "Write me binary search" creates dependence. "Explain how binary search works" creates a 10x engineer. Same tool — completely different outcome.
