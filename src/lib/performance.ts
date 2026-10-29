import { z } from "zod";

export const kpiSchema = z.object({
  kra: z.string().trim().min(2).max(150), name: z.string().trim().min(2).max(150),
  definition: z.string().trim().min(3).max(500), target: z.coerce.number().positive().max(1e12),
  actual: z.number().min(0).max(1e12).nullable(), unit: z.string().trim().min(1).max(40),
  weight: z.coerce.number().positive().max(100), direction: z.enum(["HIGHER", "LOWER"]),
  source: z.string().max(500), evidence: z.string().max(1500),
});
export type KPI = z.infer<typeof kpiSchema>;
export const calendarDate=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(`${v}T00:00:00Z`);return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;},"Choose a real calendar date");
export const reviewSchema = z.object({ id: z.string().uuid().optional(), employee_id: z.string().uuid(), title: z.string().trim().min(3).max(150), period_from: calendarDate, period_to: calendarDate, lines: z.array(kpiSchema).min(1).max(30), status: z.enum(["DRAFT", "SUBMITTED"]), review_comments: z.string().max(1500) }).refine(d => d.period_from <= d.period_to, "Invalid review period").refine(d => d.status === "DRAFT" || Math.abs(d.lines.reduce((s,l) => s+l.weight,0)-100)<0.000001, "Review weights must total 100%");
export function reviewScore(lines: KPI[]) {
  if (!lines.length || lines.some(l => l.actual === null) || Math.abs(lines.reduce((s,l) => s+l.weight,0)-100)>0.000001) return null;
  return lines.reduce((score,line) => {
    if (line.actual === null) return score;
    const achievement = line.direction === "HIGHER" ? line.actual / line.target : line.actual === 0 ? 1 : line.target / line.actual;
    return score + Math.min(1,achievement)*line.weight;
  },0);
}
export function canApproveReview(userId: string, creatorId: string, subjectUserId: string, managerUserId: string | null, companyReviewer: boolean) {
  return userId !== creatorId && userId !== subjectUserId && (companyReviewer || userId === managerUserId);
}