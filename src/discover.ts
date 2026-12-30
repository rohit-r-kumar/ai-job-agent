import fs from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { scoreJob } from "./scoring.js";
import type { RawJob, Job } from "./types.js";

const DATA_FILE = path.resolve("public/data/jobs.json");
async function getJson(url: string): Promise<any> {
  const res = await fetch(url, {
    headers: { "User-Agent": "AIJobAgentFree/2.0 (personal job discovery)" },
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error(`${url} returned HTTP ${res.status}`);
  return res.json();
}
const clean = (s: unknown) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

async function fetchSources(): Promise<RawJob[]> {
  const jobs: RawJob[] = [];
  try {
    const data = await getJson("https://www.arbeitnow.com/api/job-board-api");
    for (const x of data.data ?? []) jobs.push({
      id: `arbeitnow-${x.slug ?? x.id}`, source: "Arbeitnow", title: clean(x.title),
      company: clean(x.company_name), location: clean(x.location), url: clean(x.url),
      description: clean(x.description),
      postedAt: x.created_at ? new Date(x.created_at * 1000).toISOString() : undefined
    });
  } catch (e) { console.error("Arbeitnow failed:", String(e)); }

  try {
    const data = await getJson("https://remotive.com/api/remote-jobs?category=software-dev&limit=100");
    for (const x of data.jobs ?? []) jobs.push({
      id: `remotive-${x.id}`, source: "Remotive", title: clean(x.title),
      company: clean(x.company_name), location: clean(x.candidate_required_location),
      url: clean(x.url), description: clean(x.description),
      postedAt: clean(x.publication_date), salary: clean(x.salary)
    });
  } catch (e) { console.error("Remotive failed:", String(e)); }

  try {
    const data = await getJson("https://remoteok.com/api");
    for (const x of (Array.isArray(data) ? data.slice(1) : [])) jobs.push({
      id: `remoteok-${x.id ?? x.slug}`, source: "Remote OK", title: clean(x.position),
      company: clean(x.company), location: clean(x.location || "Remote"),
      url: clean(x.url), description: clean(x.description),
      postedAt: clean(x.date), salary: clean(x.salary)
    });
  } catch (e) { console.error("Remote OK failed:", String(e)); }
  return jobs.filter(j => j.title && j.company && /^https?:\/\//i.test(j.url));
}
function esc(s: string) { return s.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!)); }

async function notify(jobs: Job[]) {
  const { SMTP_USER, SMTP_PASS, ALERT_TO } = process.env;
  if (!SMTP_USER || !SMTP_PASS || !ALERT_TO || !jobs.length) {
    console.log("Email skipped (no new jobs or SMTP secrets missing)."); return;
  }
  const transporter = nodemailer.createTransport({ service: "gmail", auth: { user: SMTP_USER, pass: SMTP_PASS } });
  const rows = jobs.slice(0, 30).map(j =>
    `<li><b>${esc(j.title)}</b> — ${esc(j.company)} (${j.score}/100)<br>${esc(j.location)} · ${esc(j.source)}<br><a href="${esc(j.url)}">Review vacancy</a></li>`
  ).join("");
  await transporter.sendMail({
    from: SMTP_USER, to: ALERT_TO,
    subject: `AI Job Agent: ${jobs.length} new matching vacancy(s)`,
    html: `<h2>New jobs awaiting your review</h2><p>No application has been submitted.</p><ol>${rows}</ol>`
  });
}

async function main() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  let existing: Job[] = [];
  try { existing = JSON.parse(await fs.readFile(DATA_FILE, "utf8")); } catch {}
  const raw = await fetchSources();
  const scored = raw.map(scoreJob).filter((j): j is Job => Boolean(j));
  const byUrl = new Map<string, Job>();
  for (const j of scored) {
    const key = j.url.toLowerCase().replace(/[?#].*$/, "");
    if (!byUrl.has(key)) byUrl.set(key, j);
  }
  const knownIds = new Set(existing.map(j => j.id));
  const fresh = [...byUrl.values()].filter(j => !knownIds.has(j.id));
  const merged = [...fresh, ...existing].filter((j, i, a) => a.findIndex(x => x.id === j.id) === i).slice(0, 1000);
  await fs.writeFile(DATA_FILE, JSON.stringify(merged, null, 2) + "\n");
  console.log(`Fetched ${raw.length}; qualified ${byUrl.size}; new ${fresh.length}; stored ${merged.length}.`);
  await notify(fresh);
}
main().catch(e => { console.error(e); process.exit(1); });