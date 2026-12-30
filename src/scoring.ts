import type { RawJob, Job } from "./types.js";

export const SKILLS = [
  "node.js", "nodejs", "react", "typescript", "javascript", "graphql",
  "rest api", "microservices", "mongodb", "redis", "kafka", "aws",
  "azure", "system design", "generative ai", "llm", "ai integration",
  "ci/cd", "express", "postgresql", "docker", "kubernetes"
];
const TARGET_TITLES = [
  "senior software engineer", "senior full stack", "lead software engineer",
  "full stack engineer", "backend engineer", "engineering lead",
  "ai engineer", "staff software engineer", "technical lead"
];

export function scoreJob(j: RawJob): Job | null {
  const t = `${j.title} ${j.description} ${j.location} ${j.salary ?? ""}`.toLowerCase();
  const remote = /remote|anywhere|work from home|distributed/i.test(t);
  const indiaEligible = /india|worldwide|anywhere|global|asia/i.test(t) || /remote/i.test(j.location);
  if (!remote || !indiaEligible) return null;

  const matchedSkills = SKILLS.filter(s => t.includes(s));
  const titleMatch = TARGET_TITLES.some(s => j.title.toLowerCase().includes(s));
  const seniorityMatch = /senior|lead|staff|principal|7\+ years|8\+ years/i.test(t);
  const salaryKnown = Boolean(j.salary?.trim());
  const salaryMatch = salaryKnown
    ? /25\s*(lpa|lakh)|30\s*(lpa|lakh)|40\s*(lpa|lakh)|50\s*(lpa|lakh)|60\s*(lpa|lakh)|70\s*(lpa|lakh)|80\s*(lpa|lakh)|₹|inr/i.test(j.salary!)
    : false;

  const score = Math.min(100,
    Math.min(30, matchedSkills.length * 3) +
    (titleMatch ? 20 : 0) +
    (seniorityMatch ? 15 : 0) +
    15 + (salaryMatch ? 10 : salaryKnown ? 0 : 5) + 5
  );
  if (score < 45) return null;
  return { ...j, score, matchedSkills, status: "pending_review", discoveredAt: new Date().toISOString() };
}