export type JobStatus =
  | "pending_review" | "saved" | "approved_to_apply" | "applied"
  | "interview" | "offer" | "rejected" | "closed";

export type Job = {
  id: string; source: string; title: string; company: string;
  location: string; url: string; description: string;
  postedAt?: string; salary?: string; score: number;
  matchedSkills: string[]; status: JobStatus; discoveredAt: string;
  reviewedAt?: string; notes?: string;
};
export type RawJob = Omit<Job, "score" | "matchedSkills" | "status" | "discoveredAt">;