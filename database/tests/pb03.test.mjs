import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";

test("PB-03 authentication and provisioning", {skip: !process.env.PGLITE_MODULE}, async t => {
  const { PGlite } = await import(process.env.PGLITE_MODULE);
  const hooks = registerHooks({resolve(specifier, context, next) {
    if (specifier === "@electric-sql/pglite") return next(process.env.PGLITE_MODULE);
    if (specifier.startsWith("@/")) return next(new URL("../../src/"+specifier.slice(2)+".ts",import.meta.url).href);
    return next(specifier, context);
  }});
  t.after(() => hooks.deregister());
  const { drizzle } = await import("drizzle-orm/pglite");
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec(await readFile("docs/schema.sql","utf8"));
  const db = drizzle(pg);
  t.mock.module("../../src/lib/db/index.ts", {exports: {getDatabase: () => db}});
  const origin = "http://localhost:3000";
  Object.assign(process.env, {
    NEON_BRANCH:"development", BETTER_AUTH_URL:origin, BETTER_AUTH_SECRET:crypto.randomUUID(),
    RESEND_API_KEY:"re_synthetic", RESEND_FROM:"test@example.test",
    GOOGLE_CLIENT_ID:"synthetic", GOOGLE_CLIENT_SECRET:"synthetic",
  });
  let link;
  const deliveries = [];
  let rejectDelivery = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(String(url), "https://api.resend.com/emails");
    const headers = new Headers(options.headers);
    assert.equal(headers.get("authorization"), "Bearer re_synthetic");
    assert.match(headers.get("idempotency-key"), /^password-link\/[a-f0-9]{64}$/);
    const mail = JSON.parse(options.body);
    assert.equal(mail.from, "test@example.test");
    deliveries.push(mail.to);
    link = mail.text.split("#")[1];
    if (rejectDelivery) return Response.json({ name: "validation_error", message: "Rejected" }, { status: 422 });
    return Response.json({ id: crypto.randomUUID() });
  });
  const { POST } = await import("../../src/app/api/auth/[...all]/route.ts");
  const { GET: me } = await import("../../src/app/api/v1/me/route.ts");
  const { provision } = await import("../../src/lib/auth/provision.ts");
  const { issueLink, resetPassword, mailer } = await import("../../src/lib/auth/recovery.ts");
  rejectDelivery = true;
  await assert.rejects(mailer()("test@example.test", "synthetic"), /Mail delivery failed/);
  rejectDelivery = false;
  deliveries.length = 0;
  const email = "person@example.test";
  const password = "synthetic-password";
  const request = (path, body, cookie="", attempt=crypto.randomUUID()) => new Request(origin+path,{
    method:body ? "POST" : "GET", headers:{origin,cookie,"Content-Type":"application/json","Idempotency-Key":attempt},
    body:body ? JSON.stringify(body) : undefined,
  });
  const auth = (path, body, cookie) => POST(request("/api/auth/"+path,body,cookie));
  const session = async (path, body) => {
    const response = await auth(path,body);
    assert.equal(response.status,200,path);
    assert.equal((await response.json()).token,undefined);
    return response.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
  };
  const account = cookie => me(request("/api/v1/me",null,cookie));
  assert.equal((await auth("sign-up/email",{email,password,name:"Person",role:"admin"})).status,400);
  const admin = await session("sign-up/email",{email,password,name:"Person"});
  assert.equal((await account(admin)).status,403);
  const staff = {email:"staff@example.test",displayName:"Staff",targetRole:"hod",projectId:null};
  const attempt = crypto.randomUUID();
  const setup = (draft, cookie=admin) => provision(request("/api/v1/admin/accounts",draft,cookie,attempt));
  assert.equal((await setup(staff)).status,403);
  await pg.exec("INSERT INTO ptm.admin_assignment(account_id) SELECT id FROM ptm.account");
  assert.equal((await account(admin)).status,200);
  assert.equal((await setup({...staff,targetRole:"admin"})).status,422);
  assert.equal((await setup({...staff,email})).status,409);
  const created = await setup(staff);
  assert.equal(created.status,201);
  assert.equal((await setup(staff)).status,200);
  assert.deepEqual(deliveries, [staff.email]);
  assert.equal((await setup({...staff,displayName:"Changed"})).status,409);
  assert.equal((await provision(request(created.headers.get("Location"),null,admin),attempt)).status,200);
  assert.ok(link);
  assert.equal(await resetPassword(link,password),true);
  const worker = await session("sign-in/email",{email:staff.email,password});
  assert.equal((await account(worker)).status,200);
  assert.equal((await setup(staff,worker)).status,403);
  assert.equal((await provision(request(created.headers.get("Location"),null,worker),attempt)).status,403);
  await pg.exec("INSERT INTO ptm.division(hod_id) SELECT account_id FROM ptm.staff_eligibility; INSERT INTO ptm.project(code,name,purpose,zone_name,state) VALUES ('X','X','X','UTC','setup')");
  for (const targetRole of ["team_member","project_manager"]) {
    const draft = {...staff,targetRole,email:targetRole+"@example.test",projectId:"1"};
    assert.equal((await setup({...draft,projectId:"2"})).status,404);
    assert.equal((await provision(request("/api/v1/admin/accounts",draft,admin))).status,201);
  }
  assert.equal((await pg.query("SELECT count(*) FROM ptm.project_member")).rows[0].count,0);
  const two = await session("sign-in/email",{email,password});
  const unknown = await auth("request-password-reset",{email:"unknown@example.test"});
  const known = await auth("request-password-reset",{email});
  assert.deepEqual(deliveries.slice(3), [email]);
  assert.deepEqual(await unknown.json(),await known.json());
  const old = link;
  assert.equal(await issueLink(email),null);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '61 seconds'");
  const next = await issueLink(email);
  assert.equal(await resetPassword(next,password),true);
  assert.equal(await resetPassword(next,password),false);
  assert.equal(await resetPassword(old,password),false);
  assert.equal((await account(admin)).status,401);
  assert.equal((await account(two)).status,401);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '61 seconds'");
  const expired = await issueLink(email);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '30 minutes'");
  assert.equal(await resetPassword(expired,password),false);
  for (let i=0;i<2;i++) {
    assert.ok(await issueLink(email));
    await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '61 seconds'");
  }
  assert.equal(await issueLink(email),null);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '1 hour'");
  assert.ok(await issueLink(email));
  assert.equal((await auth("sign-out",{},worker)).status,200);
  assert.equal((await account(worker)).status,401);
  const active = await session("sign-in/email",{email:staff.email,password});
  await pg.exec("UPDATE ptm.account SET active=false WHERE display_name='Staff'");
  assert.equal((await account(active)).status,401);
  const google = await auth("sign-in/social",{provider:"google",callbackURL:"/"});
  assert.equal(google.status,200);
  assert.equal(new URL((await google.json()).url).hostname,"accounts.google.com");
});
