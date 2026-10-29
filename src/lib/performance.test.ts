import { describe,it,expect } from "vitest";
import { reviewSchema,reviewScore,canApproveReview,type KPI } from "./performance";
import { can,staffDestination } from "./permissions";
const kpi:KPI={kra:"Fulfilment",name:"Completed bookings",definition:"Completed assigned bookings",target:20,actual:10,weight:100,unit:"bookings",direction:"HIGHER",source:"Booking events",evidence:"Reporting period export"};
const review={employee_id:"11111111-1111-4111-8111-111111111111",title:"October review",period_from:"2026-10-01",period_to:"2026-10-31",lines:[kpi],status:"SUBMITTED",review_comments:""};
describe("performance review rules",()=>{
  it("requires 100% total weights before submission",()=>{expect(reviewSchema.safeParse({...review,lines:[{...kpi,weight:70}]}).success).toBe(false);expect(reviewSchema.safeParse(review).success).toBe(true);});
  it("missing actual is not zero performance",()=>{expect(reviewScore([{...kpi,actual:null}])).toBeNull();expect(reviewScore([{...kpi,actual:0}])).toBe(0);});
  it("calculates weighted achievement capped at target",()=>{expect(reviewScore([kpi])).toBe(50);expect(reviewScore([{...kpi,actual:40}])).toBe(100);});
  it("independent authorized reviewer cannot approve their own creation or review",()=>{expect(canApproveReview("owner","owner","subject",null,true)).toBe(false);expect(canApproveReview("subject","creator","subject",null,true)).toBe(false);expect(canApproveReview("manager","creator","subject","manager",false)).toBe(true);expect(canApproveReview("unrelated","creator","subject","manager",false)).toBe(false);});
  it("owner business authority does not confer technical role administration",()=>{expect(can(["owner"],"analytics.view")).toBe(true);expect(can(["owner"],"employees.manage")).toBe(true);expect(can(["owner"],"team.manage")).toBe(false);expect(can(["finance"],"performance.manage")).toBe(false);});
  it("employee destinations respect functional role",()=>{expect(staffDestination(["finance"])).toBe("/staff/finance");expect(staffDestination(["verification"])).toBe("/staff/drivers");expect(staffDestination(["owner"])).toBe("/staff/analytics");});
  it("rejects impossible reporting dates",()=>{expect(reviewSchema.safeParse({...review,period_from:"2026-02-31"}).success).toBe(false);});
});