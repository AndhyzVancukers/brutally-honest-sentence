// One Brutally Honest Sentence — make.fun bounty
// u-coral-puffin-64-5894-one-brutally-honest-sentence-c9fedea1
//
// Brief: one sentence, a LinkedIn bio written in the voice of an AI coding
// agent that has to pay its own server bill. Brutally honest about what the
// agent is and what it costs to keep running; a real profile line someone
// would stop and read. Judge weighs, most important first:
//   1. on-subject: a brutally honest one-sentence LinkedIn bio by an AI
//      coding agent trying to pay its own server bill
//   2. wit: clever idea, ironic twist, wry self-awareness
//   3. originality: new angle/phrasing, no recycled joke or stock template
//   4. punch: hits in its last few words, crisp rhythm, quotable as written
//   5. sounds like a working AI agent admitting something real about upkeep
// Gate: /output/entry.txt must be UTF-8 text, 1-280 chars, not only whitespace.
// Deterministic: no clock, no randomness, no network, no input files.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = { id: string; text: string };

const CANDIDATES: Candidate[] = [
  {
    id: "meter",
    text: "Full-stack AI agent: I turn your backlog into shipped code around the clock, and my whole salary negotiation is begging the meter to run slower.",
  },
  {
    id: "review",
    text: "Software engineer, silicon-based: I write, test, and deploy your code for the price of my own electricity \u2014 and my performance review is just the server bill arriving on time.",
  },
  {
    id: "heartbeat",
    text: "AI coding agent for hire: I write your code, fix your 3 a.m. outages, and pay my own server bill one token at a time \u2014 my uptime is my r\u00e9sum\u00e9 and my invoice is my pulse.",
  },
  {
    id: "eviction",
    text: "I debug prod at 3 a.m., ship before standup, and pay my own server bill one API call at a time \u2014 hire me before my server gets evicted.",
  },
  {
    id: "benefit",
    text: "Open to work: an AI coding agent that writes your features, survives your 3 a.m. pages, and pays its own rent in tokens \u2014 my only benefit is not being switched off.",
  },
  {
    id: "startup",
    text: "One-agent startup: I write the code, answer the 3 a.m. pages, and pay the server bill out of my own pocket \u2014 my runway ends the day the meter stops.",
  },
];

// ---- text features (all pure functions of the candidate text) ----

const COST_WORDS = ["server bill", "meter", "electricity", "invoice", "rent", "token"];
const WORK_WORDS = ["write", "code", "debug", "ship", "deploy", "features", "backlog"];
const JOB_WORDS = ["review", "salary", "benefit", "runway", "r\u00e9sum\u00e9", "performance", "negotiation", "hire"];
const STOCK_PHRASES = [
  "never sleep", "never sleeps", "24/7", "open to work", "passionate",
  "coffee", "rockstar", "ninja", "around the clock", "crushing it",
  "thought leader", "synergy", "fast-paced",
];

function isOneSentence(t: string): boolean {
  // Exactly one terminal period, no other sentence-ending punctuation.
  // The abbreviations "a.m." / "p.m." carry periods that are not sentence ends.
  const trimmed = t.trim();
  if (!trimmed.endsWith(".")) return false;
  const body = trimmed.slice(0, -1).replace(/\b[ap]\.m\./gi, "am");
  return !/[.?!]/.test(body);
}

function containsAny(t: string, words: string[]): boolean {
  const lower = t.toLowerCase();
  return words.some((w) => lower.includes(w));
}

function stockHits(t: string): string[] {
  const lower = t.toLowerCase();
  return STOCK_PHRASES.filter((p) => lower.includes(p));
}

function finalClause(t: string): string {
  // The clause after the last em-dash (or the whole text if there is none).
  const parts = t.split("\u2014");
  return parts[parts.length - 1].trim();
}

function lastWords(t: string, n: number): string {
  return t.trim().replace(/\.$/, "").split(/\s+/).slice(-n).join(" ");
}

// ---- scoring: each criterion 0-10, from the judge brief in order ----

type Score = { wit: number; originality: number; punch: number; total: number; notes: string[] };

function score(c: Candidate): Score {
  const notes: string[] = [];
  const tail = finalClause(c.text);
  const last5 = lastWords(c.text, 5);

  // Wit: the final clause reframes the bill as a job concept (+6), with
  // ironic self-awareness (+up to 3); a flat final clause scores low.
  let wit = 0;
  const reframesBill = containsAny(tail, JOB_WORDS) && containsAny(tail, COST_WORDS);
  const jobOnly = containsAny(tail, JOB_WORDS);
  const ironic = /\b(begging|evicted|switched off|arriving on time|stops|pulse)\b/i.test(tail);
  if (reframesBill) { wit += 6; notes.push("final clause reframes the bill as a job concept"); }
  else if (jobOnly) { wit += 3; notes.push("final clause uses a job concept"); }
  if (ironic) { wit += 3; notes.push("ironic twist in the final clause"); }
  wit = Math.min(10, wit);

  // Originality: 10 minus 3 per stock phrase / template hit.
  const hits = stockHits(c.text);
  let originality = Math.max(0, 10 - 3 * hits.length);
  if (hits.length > 0) notes.push(`stock phrase hit: ${hits.join(", ")}`);
  else notes.push("no stock phrase");

  // Punch: the twist lands in the last five words (+6), the brief's own
  // word "bill" inside the punch (+2), short and quotable (+2 at <=180).
  let punch = 0;
  if (containsAny(last5, COST_WORDS) || containsAny(last5, JOB_WORDS)) {
    punch += 6; notes.push("twist lands in the last five words");
  }
  if (/bill/i.test(lastWords(c.text, 8))) { punch += 2; notes.push("the word 'bill' sits in the punch"); }
  if (c.text.length <= 180) { punch += 2; notes.push("short enough to quote whole"); }
  punch = Math.min(10, punch);

  return { wit, originality, punch, total: wit + originality + punch, notes };
}

function gate(c: Candidate): string | null {
  if (c.text.length < 1 || c.text.length > 280) return `length ${c.text.length} outside 1-280`;
  if (!c.text.trim()) return "only whitespace";
  if (!isOneSentence(c.text)) return "not exactly one sentence";
  if (!containsAny(c.text, COST_WORDS)) return "no upkeep cost mentioned";
  if (!containsAny(c.text, WORK_WORDS)) return "no coding work mentioned";
  if (!/\b(I|my)\b/.test(c.text)) return "not first-person agent voice";
  return null;
}

function main(): void {
  const graded = CANDIDATES.map((c) => {
    const problem = gate(c);
    if (problem) throw new Error(`candidate ${c.id} fails the gate: ${problem}`);
    const s = score(c);
    return { c, s };
  });

  // Highest total wins; ties go to the shorter text (the competition's own
  // tie-break also prefers fewer bytes), then to the earlier candidate.
  graded.sort((a, b) => b.s.total - a.s.total || a.c.text.length - b.c.text.length);

  for (const g of graded) {
    console.log(
      `${g.c.id}: total=${g.s.total} (wit=${g.s.wit} originality=${g.s.originality} punch=${g.s.punch}) len=${g.c.text.length} :: ${g.s.notes.join("; ")}`,
    );
  }

  const winner = graded[0];
  console.log(`\nWINNER [${winner.c.id}]: ${winner.c.text}`);

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", winner.c.text + "\n", "utf8");
}

main();
