import fs from "node:fs/promises";
import type { Job, JobStatus } from "../src/types.js";

const file = "public/data/jobs.json";
const [id, action] = process.argv.slice(2);
const allowed: Record<string, JobStatus> = {
  save: "saved", approve: "approved_to_apply", applied: "applied",
  interview: "interview", offer: "offer", reject: "rejected", close: "closed"
};
if (!id || !action || !allowed[action]) {
  throw new Error("Usage: npm run review -- <job-id> <save|approve|applied|interview|offer|reject|close>");
}
const jobs: Job[] = JSON.parse(await fs.readFile(file, "utf8"));
const job = jobs.find(j => j.id === id);
if (!job) throw new Error(`Job not found: ${id}`);
job.status = allowed[action];
job.reviewedAt = new Date().toISOString();
await fs.writeFile(file, JSON.stringify(jobs, null, 2) + "\n");
console.log(`${job.title} at ${job.company} updated to ${job.status}.`);