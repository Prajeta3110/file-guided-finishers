import { createClient } from "@supabase/supabase-js";
const a = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const c = await Bun.file("/tmp/browser/full/cred.json").json();
console.log("quotes",(await a.from("quote_requests").select("id").eq("contact_name","Zz QA Quote")).data?.length, "contacts",(await a.from("contact_messages").select("id").eq("name","Zz QA Contact")).data?.length);
const bs=(await a.from("bookings").select("id").eq("customer_name","Zz QA Customer")).data??[];
for (const b of bs){ await a.from("booking_events").delete().eq("booking_id",b.id); await a.from("booking_replies").delete().eq("booking_id",b.id); await a.from("bookings").delete().eq("id",b.id); }
console.log("bookings removed",bs.length);
await a.from("drivers").delete().eq("full_name","Zz QA Driver");
await a.from("driver_applications").delete().eq("full_name","Zz QA Driver");
await a.from("quote_requests").delete().eq("contact_name","Zz QA Quote");
await a.from("contact_messages").delete().eq("name","Zz QA Contact");
await a.from("tariffs").delete().eq("city","Qacity");
await a.from("user_roles").delete().eq("user_id",c.id);
console.log("user", !(await a.auth.admin.deleteUser(c.id)).error);
for (const t of ["bookings","drivers","driver_applications","quote_requests","contact_messages","tariffs"]) console.log(t,(await a.from(t).select("*",{count:"exact",head:true})).count);
