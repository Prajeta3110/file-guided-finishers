import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { can } from "./permissions";
import { reviewSchema, kpiSchema, canApproveReview } from "./performance";

type Ctx = { userId: string; supabase: unknown };
async function access(context: Ctx) {
  const client = context.supabase as SupabaseClient<Database>;
  const { data: roles, error } = await client.rpc("active_employee_roles");
  if (error) throw new Error("Could not verify access");
  const { data: self, error: selfError } = await client.from("employees").select("*").eq("user_id", context.userId).maybeSingle();
  if (selfError) throw new Error("Could not verify employee account");
  if (self && (self.account_status !== "ACTIVE" || self.employment_status !== "ACTIVE")) throw new Error("Employee account is inactive");
  return { roles: roles ?? [], self };
}
async function staffDB(context: Ctx) {
  const a = await access(context);
  if (!a.roles.length) throw new Error("Employee access required");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  return { ...a, db };
}
async function scopedIds(context: Ctx, db: SupabaseClient<Database>, self: Awaited<ReturnType<typeof access>>["self"], company: boolean) {
  if (company) return null;
  if (!self) return [];
  // Include the full reporting chain (direct and indirect reports); hierarchy cycles are blocked by a DB trigger.
  const ids = new Set<string>([self.id]);
  let frontier = [self.id];
  for (let depth = 0; frontier.length && depth < 20; depth++) {
    const { data, error } = await db.from("employees").select("id").in("manager_id", frontier);
    if (error) throw new Error("Could not read reporting team");
    frontier = (data ?? []).map(e => e.id).filter(id => !ids.has(id));
    frontier.forEach(id => ids.add(id));
  }
  return [...ids];
}
export const getWorkforce = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { db, roles, self } = await staffDB(context);
  const company = can(roles,"performance.manage");
  const ids = await scopedIds(context,db,self,company);
  const employees = []; const reviews = []; const tasks = [];
  for (let offset=0;;offset+=1000) {
    let q = db.from("employees").select("*").order("employee_code").range(offset,offset+999);
    if (ids) q=q.in("id",ids);
    const r=await q; if(r.error) throw new Error("Could not load employee records"); employees.push(...r.data); if(r.data.length<1000) break;
  }
  for (let offset=0;;offset+=1000) {
    let q = db.from("employee_reviews").select("*").order("created_at",{ascending:false}).order("id").range(offset,offset+999);
    if(ids) q=q.in("employee_id",ids);
    const r=await q; if(r.error) throw new Error("Could not load reviews"); reviews.push(...r.data); if(r.data.length<1000) break;
  }
  for (let offset=0;;offset+=1000) {
    let q=db.from("employee_tasks").select("*").order("deadline").order("id").range(offset,offset+999);
    if(ids) q=q.in("employee_id",ids);
    const r=await q; if(r.error) throw new Error("Could not load employee tasks"); tasks.push(...r.data); if(r.data.length<1000) break;
  }
  return { employees, reviews, tasks, selfId: self?.id ?? null, userId: context.userId, company, manage: can(roles,"employees.manage") };
});
const employeeSchema=z.object({ id:z.string().uuid().optional(), email:z.string().email(), employee_code:z.string().trim().min(2).max(40), full_name:z.string().trim().min(2).max(100), designation:z.string().max(100), department:z.string().max(100), manager_id:z.string().uuid().nullable(), employment_status:z.enum(["ACTIVE","INACTIVE"]), account_status:z.enum(["ACTIVE","SUSPENDED"]) });
export const saveEmployee=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>employeeSchema.parse(d)).handler(async({data,context})=>{
  const {db,roles}=await staffDB(context); if(!can(roles,"employees.manage")) throw new Error("Employee management permission required");
  let userId:string|null=null;
  for(let page=1;;page++) { const r=await db.auth.admin.listUsers({page,perPage:200}); if(r.error) throw new Error("Could not find account"); const u=r.data.users.find(u=>u.email?.toLowerCase()===data.email.toLowerCase()); if(u) {userId=u.id;break;} if(r.data.users.length<200)break; }
  if(!userId)throw new Error("This employee must create an account first");
  if(userId===context.userId&&(data.account_status!=="ACTIVE"||data.employment_status!=="ACTIVE"))throw new Error("You cannot deactivate your own account");
  if(data.id){const r=await db.from("employees").select("user_id").eq("id",data.id).single();if(r.data?.user_id!==userId)throw new Error("Employee identity cannot be replaced");}
  const {id,email,...row}=data; const payload={...row,user_id:userId,updated_by:context.userId,updated_at:new Date().toISOString()};
  const r=id?await db.from("employees").update(payload).eq("id",id):await db.from("employees").insert({...payload,created_by:context.userId});
  if(r.error)throw new Error("Could not save employee. Check duplicate IDs or reporting cycles"); return {ok:true};
});
export const saveReview=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>reviewSchema.parse(d)).handler(async({data,context})=>{
  const {db,roles,self}=await staffDB(context); const ids=await scopedIds(context,db,self,can(roles,"performance.manage")); if(ids&&!ids.includes(data.employee_id))throw new Error("Review outside your reporting team");
  if(data.id){const old=await db.from("employee_reviews").select("*").eq("id",data.id).single();if(!old.data||old.data.employee_id!==data.employee_id||old.data.created_by!==context.userId||old.data.status==="APPROVED")throw new Error("Only the creator can edit an unapproved review");}
  const {id,...row}=data;const payload={...row,lines:row.lines,updated_by:context.userId,updated_at:new Date().toISOString()};
  const r=id?await db.from("employee_reviews").update(payload).eq("id",id).neq("status","APPROVED"):await db.from("employee_reviews").insert({...payload,created_by:context.userId});if(r.error)throw new Error("Could not save review"); return{ok:true};
});
export const approveReview=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),decision:z.enum(["APPROVED","REJECTED"]),comments:z.string().trim().min(3).max(1500)}).parse(d)).handler(async({data,context})=>{
  const {db,roles}=await staffDB(context);const {data:r}=await db.from("employee_reviews").select("*").eq("id",data.id).single();if(!r||r.status!=="SUBMITTED")throw new Error("Submit the review first");
  const {data:subject}=await db.from("employees").select("*").eq("id",r.employee_id).single();if(!subject)throw new Error("Employee not found");
  const manager=subject.manager_id?(await db.from("employees").select("user_id").eq("id",subject.manager_id).single()).data:null;
  if(!canApproveReview(context.userId,r.created_by,subject.user_id,manager?.user_id??null,can(roles,"performance.manage")))throw new Error("Independent authorized reviewer required");
  const lines=z.array(kpiSchema).parse(r.lines);if(data.decision==="APPROVED"&&lines.some(l=>l.actual===null||!l.source.trim()||!l.evidence.trim()))throw new Error("Every KPI needs an actual, source and evidence");
  const res=await db.from("employee_reviews").update({status:data.decision,review_comments:data.comments,reviewer_id:context.userId,updated_by:context.userId}).eq("id",r.id).eq("status","SUBMITTED").select("id").single();if(res.error)throw new Error("Could not approve review");return{ok:true};
});
export const saveEmployeeTask=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>z.object({employee_id:z.string().uuid(),title:z.string().trim().min(3).max(150),department:z.string().max(100),deadline:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),priority:z.enum(["NORMAL","URGENT"])}).parse(d)).handler(async({data,context})=>{
  const {db,roles,self}=await staffDB(context); const ids=await scopedIds(context,db,self,can(roles,"performance.manage"));if(ids&&!ids.includes(data.employee_id))throw new Error("Task outside your team"); const r=await db.from("employee_tasks").insert({...data,created_by:context.userId,updated_by:context.userId});if(r.error)throw new Error("Could not assign task");return{ok:true};
});
export const updateEmployeeTask=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>z.object({id:z.string().uuid(),status:z.enum(["IN_PROGRESS","SUBMITTED","APPROVED","REJECTED"]),evidence:z.string().max(2000),comments:z.string().max(1500)}).parse(d)).handler(async({data,context})=>{
  const {db,roles,self}=await staffDB(context);const {data:t}=await db.from("employee_tasks").select("*").eq("id",data.id).single();if(!t||t.status==="APPROVED")throw new Error("Task unavailable");const {data:subject}=await db.from("employees").select("*").eq("id",t.employee_id).single();if(!subject)throw new Error("Employee unavailable");
  const approve=["APPROVED","REJECTED"].includes(data.status);if(approve){if(t.status!=="SUBMITTED"||context.userId===subject.user_id||context.userId===t.created_by||(!can(roles,"performance.manage")&&subject.manager_id!==self?.id))throw new Error("Independent task approver required");if(!data.comments.trim())throw new Error("Review comments required");}else if(context.userId!==subject.user_id)throw new Error("Only the assigned employee can submit evidence");
  if(data.status==="SUBMITTED"&&!data.evidence.trim())throw new Error("Completion evidence required"); const r=await db.from("employee_tasks").update({status:data.status,evidence:approve?t.evidence:data.evidence,review_comments:data.comments,updated_by:context.userId,approved_by:approve?context.userId:null}).eq("id",t.id).eq("status",t.status).select("id").single();if(r.error)throw new Error("Could not update task");return{ok:true};
});
export const getDriverPortal=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const client=context.supabase as SupabaseClient<Database>; const link=await client.from("driver_accounts").select("driver_id").eq("user_id",context.userId).maybeSingle();if(link.error)throw new Error("Could not verify driver identity");if(!link.data)return{driver:null,application:null,bookings:[]};
  const {supabaseAdmin:db}=await import("@/integrations/supabase/client.server");const {data:driver}=await db.from("drivers").select("id,full_name,city,active,transmissions,application_id").eq("id",link.data.driver_id).single();if(!driver)return{driver:null,application:null,bookings:[]};
  const application=driver.application_id?(await db.from("driver_applications").select("status,licence_expiry,review_note").eq("id",driver.application_id).single()).data:null;
  if(!driver.active)return{driver,application,bookings:[]}; const bookings=[];for(let offset=0;;offset+=1000){const r=await db.from("bookings").select("id,reference,service_slug,city,start_at,duration_hours,status,pickup_address,destination,transmission,vehicle_type,notes,customer_name").eq("driver_id",driver.id).order("start_at",{ascending:false}).order("id").range(offset,offset+999);if(r.error)throw new Error("Could not load assigned duties");bookings.push(...r.data);if(r.data.length<1000)break;}return{driver,application,bookings};
});
export const linkDriverAccount=createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator((d:unknown)=>z.object({driver_id:z.string().uuid(),email:z.string().email()}).parse(d)).handler(async({data,context})=>{
  const {db,roles}=await staffDB(context);if(!can(roles,"drivers.manage"))throw new Error("Driver verification permission required");const driver=await db.from("drivers").select("active,application_id").eq("id",data.driver_id).single();if(!driver.data?.active||!driver.data.application_id)throw new Error("Only approved active drivers can be linked");const application=await db.from("driver_applications").select("email,status").eq("id",driver.data.application_id).single();if(application.data?.status!=="APPROVED"||application.data.email?.toLowerCase()!==data.email.toLowerCase())throw new Error("Account email must match the manually approved driver application");let id:string|null=null;for(let page=1;;page++){const r=await db.auth.admin.listUsers({page,perPage:200});if(r.error)throw new Error("Could not find account");const u=r.data.users.find(u=>u.email?.toLowerCase()===data.email.toLowerCase());if(u){id=u.id;break;}if(r.data.users.length<200)break;}if(!id)throw new Error("Driver must register an account first");const r=await db.from("driver_accounts").insert({driver_id:data.driver_id,user_id:id,created_by:context.userId});if(r.error)throw new Error("Driver or account already linked");return{ok:true};
});