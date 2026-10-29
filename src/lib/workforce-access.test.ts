import { describe,it,expect,vi } from "vitest";
const mock=vi.hoisted(()=>({roles:[] as string[],employee:null as null|{id:string;account_status:string;employment_status:string},adminRead:vi.fn()}));
vi.mock("@tanstack/react-start",()=>({createServerFn:()=>{const b={middleware:()=>b,inputValidator:()=>b,handler:(fn:unknown)=>fn};return b;}}));
vi.mock("@/integrations/supabase/auth-middleware",()=>({requireSupabaseAuth:{}}));
vi.mock("@/integrations/supabase/client.server",()=>({supabaseAdmin:{from:mock.adminRead}}));
import { getWorkforce,saveEmployee,approveReview,getDriverPortal } from "./workforce.functions";
const invoke=(fn:unknown,context:unknown,data:unknown={})=>(fn as (a:unknown)=>Promise<unknown>)({context,data});
const context={userId:"customer",supabase:{rpc:async()=>({data:mock.roles,error:null}),from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:mock.employee,error:null})})})})}};
describe("workforce server boundaries",()=>{
  it("customers cannot read employee records",async()=>{mock.roles=[];mock.employee=null;mock.adminRead.mockClear();await expect(invoke(getWorkforce,context)).rejects.toThrow("Employee access");expect(mock.adminRead).not.toHaveBeenCalled();});
  it("suspended employees cannot use privileged workforce reads or writes",async()=>{mock.roles=[];mock.employee={id:"e",account_status:"SUSPENDED",employment_status:"ACTIVE"};mock.adminRead.mockClear();for(const fn of [getWorkforce,saveEmployee,approveReview])await expect(invoke(fn,context)).rejects.toThrow("inactive");expect(mock.adminRead).not.toHaveBeenCalled();});
  it("unlinked driver accounts never read customer bookings",async()=>{mock.adminRead.mockClear();const r=await invoke(getDriverPortal,{userId:"customer",supabase:{from:(table:string)=>{expect(table).toBe("driver_accounts");return{select:()=>({eq:(column:string,value:string)=>{expect(column).toBe("user_id");expect(value).toBe("customer");return{maybeSingle:async()=>({data:null,error:null})};}})};}}});expect(r).toEqual({driver:null,application:null,bookings:[]});expect(mock.adminRead).not.toHaveBeenCalled();});
});