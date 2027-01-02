import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";

test("PB-03 authentication, PB-04 authorization and PB-05 commands", {skip: !process.env.PGLITE_MODULE}, async t => {
  const { PGlite } = await import(process.env.PGLITE_MODULE);
  const hooks = registerHooks({resolve(specifier, context, next) {
    if (specifier === "@electric-sql/pglite") return next(process.env.PGLITE_MODULE);
    if (specifier === "server-only") return {url:"data:text/javascript,export%20%7B%7D",shortCircuit:true};
    if (specifier.startsWith("@/")) {
      const source = new URL("../../src/"+specifier.slice(2)+".ts",import.meta.url);
      if (existsSync(source)) return next(source.href);
      const barrel = new URL("../../src/"+specifier.slice(2)+"/index.ts",import.meta.url);
      if (existsSync(barrel)) return next(barrel.href);
    }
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
  const { POST: createStaff } = await import("../../src/app/api/v1/admin/accounts/route.ts");
  const { GET: readReceipt } = await import("../../src/app/api/v1/command-receipts/[attempt]/route.ts");
  const { createAuthService } = await import("../../src/server/auth/service.ts");
  const { issueLink, resetPassword } = await import("../../src/server/auth/recovery.ts");
  const { createPasswordLinkMailer } = await import("../../src/lib/email/resend.ts");
  const authService = createAuthService(db, {
    baseURL: origin,
    secret: process.env.BETTER_AUTH_SECRET,
    branch: process.env.NEON_BRANCH,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  });
  const commandRuntime = { db, origin, identity: authService.identity };
  rejectDelivery = true;
  await assert.rejects(createPasswordLinkMailer(process.env).send("test@example.test", "synthetic", origin), /Mail delivery failed/);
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
  const setup = (draft, cookie=admin) => createStaff(request("/api/v1/admin/accounts",draft,cookie,attempt));
  assert.equal((await setup(staff)).status,403);
  await pg.exec("INSERT INTO ptm.admin_assignment(account_id) SELECT id FROM ptm.account");
  assert.equal((await account(admin)).status,200);
  assert.equal((await setup({...staff,targetRole:"admin"})).status,422);
  assert.equal((await setup({...staff,targetRole:"team_member",projectId:"invalid"})).status,422);
  const wrongOrigin = request("/api/v1/admin/accounts",staff,admin,attempt);
  wrongOrigin.headers.set("origin","https://example.test");
  assert.equal((await createStaff(wrongOrigin)).status,403);
  assert.equal((await createStaff(request("/api/v1/admin/accounts",staff,admin,"invalid"))).status,400);
  assert.equal((await setup({...staff,email})).status,409);
  const [created, duplicate] = (await Promise.all([setup(staff), setup(staff)])).sort((a,b) => b.status-a.status);
  assert.equal(duplicate.status, 200);
  assert.equal(created.status,201);
  const receipt = (cookie, path = created.headers.get("Location")) =>
    readReceipt(request(path, null, cookie), {params: Promise.resolve({attempt})});
  assert.equal((await setup(staff)).status,200);
  assert.deepEqual(deliveries, [staff.email]);
  assert.equal((await setup({...staff,displayName:"Changed"})).status,409);
  const recorded = await receipt(admin);
  assert.equal(recorded.status,200);
  const original = await created.json();
  assert.deepEqual(await duplicate.json(), {...original, replayed:true});
  assert.deepEqual(await recorded.json(), {...original, replayed:true});
  assert.equal(original.resourcePath, null);
  assert.equal(original.operationId, "provisionStaffAccount");
  assert.equal(original.projectId, null);
  assert.equal(original.attempt, attempt);
  assert.match(original.committedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/);
  const { rows: history } = await pg.query("SELECT subject_ref,changes FROM ptm.audit_event");
  assert.deepEqual(history, [{subject_ref:original.resultRef, changes:{targetRole:"hod"}}]);
  await t.test("PB-05: missing mail configuration blocks only new staff writes", async () => {
    const key = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
      const draft = {...staff, email:"unconfigured@example.test"};
      const failed = await createStaff(request("/api/v1/admin/accounts",draft,admin));
      assert.equal(failed.status, 503);
      assert.equal((await failed.json()).code, "UNAVAILABLE");
      const {rows} = await pg.query('SELECT id FROM auth."user" WHERE email=$1', [draft.email]);
      assert.equal(rows.length, 0);
      assert.equal((await receipt(admin)).status, 200);
      assert.equal((await setup(staff)).status, 200);
      assert.deepEqual(deliveries, [staff.email]);
    } finally {
      process.env.RESEND_API_KEY = key;
    }
  });
  assert.ok(link);
  assert.equal(await resetPassword(db,link,password),true);
  const worker = await session("sign-in/email",{email:staff.email,password});
  const actorFor = cookie => authService.identity(new Headers({cookie}));
  assert.equal((await account(worker)).status,403);
  const pendingHod = await actorFor(worker);
  assert.equal(pendingHod.staffProvisioned, true);
  assert.equal(pendingHod.staff, false);
  assert.equal((await setup(staff,worker)).status,403);
  assert.equal((await receipt(worker)).status,403);
  await pg.exec("INSERT INTO ptm.division(hod_id) SELECT account_id FROM ptm.staff_eligibility; INSERT INTO ptm.project(code,name,purpose,zone_name,state) VALUES ('X','X','X','UTC','setup')");
  const staffSessions = {};
  const staffAccountIds = {};
  for (const targetRole of ["team_member","project_manager"]) {
    const draft = {...staff,targetRole,email:targetRole+"@example.test",projectId:"1"};
    assert.equal((await setup({...draft,projectId:"2"})).status,404);
    const response = await createStaff(request("/api/v1/admin/accounts", draft, admin));
    assert.equal(response.status, 201);
    staffAccountIds[targetRole] = (await response.json()).resultRef;
    assert.equal(await resetPassword(db, link, password), true);
    staffSessions[targetRole] = await session("sign-in/email", {email: draft.email, password});
    assert.equal((await account(staffSessions[targetRole])).status, 403);
  }
  assert.equal((await pg.query("SELECT count(*) FROM ptm.project_member")).rows[0].count,0);
  async function assertContexts(cookie, projects, divisionRole = null, adminRole = false) {
    const response = await account(cookie);
    assert.equal(response.status, 200);
    const context = await response.json();
    assert.deepEqual(context.projects, projects);
    assert.equal(context.divisionRole, divisionRole);
    assert.equal(context.adminRole, adminRole);
  }

  await t.test("An appointment takes effect on the existing session", async () => {
    await assertContexts(worker, [], "hod");
    assert.equal((await actorFor(worker)).staff, true);
    await assertContexts(admin, [], null, true);
    assert.equal((await receipt(admin, created.headers.get("Location") + "&projectId=2")).status, 404);
  });

  await t.test("PM, member and personal grants stay scoped and revoke on the next request", async () => {
    const project = "1";
    const member = staffAccountIds.team_member;
    const pm = staffAccountIds.project_manager;
    const requesterContext = {projectId: project, role: "requester"};
    const memberContext = {projectId: project, role: "team_member"};
    const pmContext = {projectId: project, role: "project_manager"};
    // A second project has a real participant; neither staff account should see it.
    await pg.exec("INSERT INTO ptm.project(code,name,purpose,zone_name,state) VALUES ('Y','Y','Y','UTC','setup')");
    const personal = await session("sign-up/email", {email:"participant@example.test", password, name:"Participant"});
    const personalActor = await actorFor(personal);
    await pg.query("INSERT INTO ptm.participant(account_id,project_id) VALUES ($1,2)", [personalActor.id]);
    await assertContexts(personal, [{projectId:"2", role:"requester"}]);

    await pg.query("UPDATE ptm.project SET pm_id=$1 WHERE id=$2", [pm, project]);
    await assertContexts(staffSessions.project_manager, [pmContext]);
    await pg.query("INSERT INTO ptm.participant(account_id,project_id) VALUES ($1,$2),($3,$2)", [member, project, pm]);
    await assertContexts(staffSessions.project_manager, [pmContext, requesterContext]);

    await pg.query("INSERT INTO ptm.project_member(account_id,project_id,state) VALUES ($1,$2,'invited')", [member, project]);
    await assertContexts(staffSessions.team_member, [requesterContext]);
    const changeMembership = state => pg.query(
      "UPDATE ptm.project_member SET state=$1 WHERE account_id=$2 AND project_id=$3", [state, member, project]);
    await changeMembership("active");
    await assertContexts(staffSessions.team_member, [requesterContext, memberContext]);
    assert.equal((await receipt(staffSessions.team_member)).status, 403);
    await changeMembership("removed");
    await assertContexts(staffSessions.team_member, [requesterContext]);
    assert.equal((await actorFor(staffSessions.team_member)).staff, false);
    await pg.query("DELETE FROM ptm.participant WHERE project_id=$1", [project]);
    assert.equal((await account(staffSessions.team_member)).status, 403);
    await assertContexts(staffSessions.project_manager, [pmContext]);
    await pg.query("UPDATE ptm.project SET pm_id=NULL WHERE id=$1", [project]);
    assert.equal((await account(staffSessions.project_manager)).status, 403);
    await assertContexts(personal, [{projectId:"2", role:"requester"}]);
  });
  await t.test("PB-05: a failed receipt rolls back account, eligibility and history", async () => {
    const draft = {...staff, email:"rollback@example.test"};
    const key = crypto.randomUUID();
    const send = () => createStaff(request("/api/v1/admin/accounts", draft, admin, key));
    await pg.exec("ALTER TABLE ptm.command_receipt ADD CONSTRAINT fail_receipt CHECK (false) NOT VALID");
    const failed = await send();
    assert.equal(failed.status, 503);
    assert.equal((await failed.json()).code, "RECONCILE_REQUIRED");
    await pg.exec("ALTER TABLE ptm.command_receipt DROP CONSTRAINT fail_receipt");
    const {rows} = await pg.query(`SELECT
      (SELECT count(*) FROM auth."user" WHERE email=$1) AS users,
      (SELECT count(*) FROM ptm.staff_eligibility) AS eligibility,
      (SELECT count(*) FROM ptm.audit_event) AS events,
      (SELECT count(*) FROM ptm.command_receipt WHERE attempt=$2) AS receipts`, [draft.email,key]);
    assert.deepEqual(rows, [{users:0, eligibility:3, events:3, receipts:0}]);
    assert.equal((await send()).status, 201);
    assert.equal((await send()).status, 200);
    assert.equal(deliveries.filter(address => address === draft.email).length, 1);
  });

  await t.test("PB-05: a serialization rollback retries once with the original attempt", async () => {
    const { executeCommand } = await import("../../src/server/commands/execute.ts");
    const { sql } = await import("drizzle-orm");
    let writes = 0;
    let checks = 0;
    const key = crypto.randomUUID();
    const response = await executeCommand(commandRuntime, request("/test", {}, admin, key), {
      operationId:"testRollback", projectId:"2", input:{}, successStatus:200,
      async authorize() { checks++; },
      async write(tx) {
        await tx.execute(sql`UPDATE ptm.project SET revision=revision+1 WHERE id=2`);
        if (++writes === 1) {
          await tx.execute(sql`DO $$ BEGIN RAISE EXCEPTION 'rollback' USING ERRCODE='40001'; END $$`);
        }
        return {resultRef:"2", subjectKind:"project", changes:{revision:"2"}};
      },
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).attempt, key);
    assert.equal(writes, 2);
    assert.equal(checks, 4);
    const {rows} = await pg.query("SELECT revision FROM ptm.project WHERE id=2");
    assert.equal(rows[0].revision, 2);
  });

  await t.test("PB-05: replay precedes stale revision checks and current access is required", async () => {
    const { executeCommand, CommandError } = await import("../../src/server/commands/execute.ts");
    const { sql } = await import("drizzle-orm");
    const change = (key, purpose) => executeCommand(commandRuntime, request("/test", {purpose}, worker, key), {
      operationId:"testProjectChange", projectId:"1", input:{purpose}, expectedRevision:"1", successStatus:200,
      async authorize(tx, actorId) {
        const { rows } = await tx.execute(sql`SELECT id FROM ptm.division WHERE hod_id=${actorId}`);
        if (!rows.length) throw new CommandError(403,"FORBIDDEN");
      },
      async write(tx) {
        await tx.execute(sql`UPDATE ptm.project SET purpose=${purpose}, revision=revision+1 WHERE id=1`);
        return {resultRef:"1", subjectKind:"project", changes:{purpose}};
      },
    });
    const attempts = ["first","second"].map(purpose => ({key:crypto.randomUUID(), purpose}));
    const results = await Promise.all(attempts.map(async intent => ({
      ...intent, response:await change(intent.key,intent.purpose)
    })));
    const [winner, loser] = results.sort((a,b) => a.response.status-b.response.status);
    const {key,purpose,response:first} = winner;
    const stale = loser.response;
    assert.equal(first.status, 200);
    assert.equal(stale.status, 409);
    assert.equal((await stale.json()).code, "REVISION_CONFLICT");
    assert.deepEqual(await (await change(key,purpose)).json(), {...await first.json(),replayed:true});
    assert.equal((await change(key,"changed")).status, 409);
    const {rows} = await pg.query(`SELECT purpose,revision,
      (SELECT count(*) FROM ptm.audit_event WHERE action='testProjectChange') AS events,
      (SELECT count(*) FROM ptm.command_receipt WHERE operation='testProjectChange') AS receipts
      FROM ptm.project WHERE id=1`);
    assert.deepEqual(rows, [{purpose,revision:2,events:1,receipts:1}]);
    await pg.exec("UPDATE ptm.division SET hod_id=(SELECT account_id FROM ptm.admin_assignment)");
    assert.equal((await change(key,purpose)).status, 403);
  });

  await t.test("PB-05: Axios recovers a lost acknowledgement from the actual receipt route", async t => {
    const { default: axios } = await import("axios");
    const originalAdapter = axios.defaults.adapter;
    t.after(() => { axios.defaults.adapter = originalAdapter; });
    const key = crypto.randomUUID();
    const draft = {...staff, email:"interrupted@example.test", targetRole:"team_member", projectId:"1"};
    const calls = [];
    let committed;
    axios.defaults.adapter = async config => {
      calls.push(config.method);
      if (config.method === "post") {
        const posted = await createStaff(request(config.baseURL+config.url,JSON.parse(config.data),admin,
          config.headers.get("Idempotency-Key")));
        committed = await posted.json();
        throw new axios.AxiosError("Disconnected", "ERR_NETWORK");
      }
      const path = config.baseURL+config.url+"?"+new URLSearchParams(config.params);
      const response = await readReceipt(request(path,null,admin), {params:Promise.resolve({attempt:key})});
      return {status:response.status, data:await response.json(), headers:{}, config};
    };
    const { submitCommand } = await import("../../src/lib/api/commands.ts");
    const outcome = await submitCommand("/admin/accounts",
      {attempt:key, operationId:"provisionStaffAccount", projectId:"1"},
      draft, new AbortController().signal, () => calls.push("checking"));
    assert.deepEqual(calls, ["post","checking","get"]);
    assert.deepEqual(outcome, {kind:"confirmed", receipt:{...committed, replayed:true}});
    assert.equal(deliveries.filter(address => address === draft.email).length, 1);
  });

  await t.test("PB-05: failed delivery after commit still has an authorized receipt", async () => {
    const key = crypto.randomUUID();
    const draft = {...staff, email:"delivery@example.test", targetRole:"team_member", projectId:"1"};
    const send = () => createStaff(request("/api/v1/admin/accounts",draft,admin,key));
    rejectDelivery = true;
    const response = await send();
    rejectDelivery = false;
    assert.equal(response.status, 503);
    const path = "/api/v1/command-receipts/"+key+"?operationId=provisionStaffAccount&projectId=1";
    const lookup = () => readReceipt(request(path,null,admin), {params:Promise.resolve({attempt:key})});
    const confirmed = await lookup();
    assert.equal(confirmed.status, 200);
    assert.deepEqual(await confirmed.json(), await (await send()).json());
    assert.equal(deliveries.filter(address => address === draft.email).length, 1);
    await pg.exec("DELETE FROM ptm.admin_assignment");
    assert.equal((await lookup()).status, 403);
    assert.equal((await send()).status, 403);
  });
  deliveries.length = 0;
  const two = await session("sign-in/email",{email,password});
  const unknown = await auth("request-password-reset",{email:"unknown@example.test"});
  const known = await auth("request-password-reset",{email});
  assert.deepEqual(deliveries, [email]);
  assert.deepEqual(await unknown.json(),await known.json());
  const old = link;
  assert.equal(await issueLink(db,email),null);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '61 seconds'");
  const next = await issueLink(db,email);
  assert.equal(await resetPassword(db,next,password),true);
  assert.equal(await resetPassword(db,next,password),false);
  assert.equal(await resetPassword(db,old,password),false);
  assert.equal((await account(admin)).status,401);
  assert.equal((await account(two)).status,401);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '61 seconds'");
  const expired = await issueLink(db,email);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '30 minutes'");
  assert.equal(await resetPassword(db,expired,password),false);
  for (let i=0;i<2;i++) {
    assert.ok(await issueLink(db,email));
    await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '61 seconds'");
  }
  assert.equal(await issueLink(db,email),null);
  await pg.exec("UPDATE auth.reset_request SET issued_at=clock_timestamp()-interval '1 hour'");
  assert.ok(await issueLink(db,email));
  assert.equal((await auth("sign-out",{},worker)).status,200);
  assert.equal((await account(worker)).status,401);
  const active = await session("sign-in/email",{email:staff.email,password});
  await pg.exec("UPDATE ptm.account SET active=false WHERE display_name='Staff'");
  assert.equal((await account(active)).status,401);
  const google = await auth("sign-in/social",{provider:"google",callbackURL:"/"});
  assert.equal(google.status,200);
  assert.equal(new URL((await google.json()).url).hostname,"accounts.google.com");
});
