# LLM prompt playbook (templates)

**Purpose:** Reusable prompts for clarity, planning criticism, and verification — for humans or agents. Not auto-loaded by Cursor unless you paste or cite this file.

---

## Clarify First Rewrite

**Prompt:** Rewrite the following text so it is extremely clear, simple, and easy to understand for someone with no prior context. Remove ambiguity, break down complex sentences, and make the flow logical from one idea to the next. Keep the original meaning, intent, and key points exactly the same, but improve readability, structure, and coherence so the message feels effortless to follow.

**Text to rewrite:** [paste text].

---

## Interview until confident (intent)

**Prompt:** I am about to start this project. Interview me until you have 95% confidence about what I actually want, not what I think I should want.

---

## Prompt station: multi-angle problem solver

**Prompt:** Analyze the following problem from multiple high-leverage perspectives: [describe problem].

1. **Strategic lens:** Big-picture goals and positioning.  
2. **Operational lens:** Execution and processes.  
3. **Financial lens:** Costs, ROI, trade-offs.  
4. **Behavioral lens:** Human factors, incentives, resistance.  
5. **Systemic lens:** Interdependencies and long-term effects.

For each perspective, clearly identify **constraints**, **opportunities**, and **key friction points**.

Then **synthesize** these insights into one cohesive solution optimized across those dimensions. Present it in a clear, **action-oriented** format with a strong justification for why it works.

---

## The prompt that works (honest critic)

**Role:** Act as a sharp, experienced critic who genuinely wants this to succeed — which is why you will be honest about what is wrong with it.

**Here is [my idea / plan / piece of content / decision]:**

[PASTE YOUR THING HERE]

**Do this in order:**

1. **Step 1 — Steel man it**  
   In 2–3 sentences, articulate the strongest possible version of this. What is the best case if this works exactly as intended?

2. **Step 2 — Find the real problems**  
   What is actually wrong with it — not small edits. Real problems: assumptions that do not hold, unclear audience, failure modes not considered. Be specific. Do not soften.

3. **Step 3 — The hardest question**  
   Ask the single question I most need to answer before moving forward — the one I am probably avoiding.

4. **Step 4 — What I would change**  
   If you were building this instead of me, what would you do differently? One concrete suggestion.

**Rules:** Do not say it is good unless you mean it. Do not list easy fixes to avoid the hard ones. Prefer bad news now over surprise later.

### How to use this prompt

1. Copy the prompt block above.  
2. Replace *[my idea / plan / piece of content / decision]* with what you are working on. Be specific (e.g. “a newsletter series about AI for non-technical professionals” beats “a content idea”).  
3. Put the real artefact under **[PASTE YOUR THING HERE]** (paragraph or full document — more context helps).  
4. Run in Claude, ChatGPT, or your usual tool.  
5. Pay most attention to **Step 3** (the hardest question).

---

## Skill-style meta: grill-me

**name:** grill-me  

**description:** Interview the user relentlessly about a plan or design until reaching shared understanding, resolving each branch of the decision tree. Use when the user wants to stress-test a plan, get grilled on a design, or says **“grill me”**.

---

## Response audit & confidence (post-answer)

After you produce an answer, apply this checklist **to that answer**:

1. **Flag every specific claim** — statistics, dates, names, studies, or other source references.  
2. For each claim, rate confidence: **High** (certain), **Medium** (believe correct but cannot fully verify), **Low** (uncertain or approximate).  
3. For **Medium** or **Low**, say exactly what to verify before relying on it.  
4. If any cited source or study does **not** exist or cannot be confirmed real, say so directly.  

Do not soften. Prefer uncertainty stated now over wrong later.
