// Query mappings for the PostgreSQL 18 domain schema through migration 0002.
// SQL migrations own physical constraints, indexes, foreign keys and triggers.
// Never use Drizzle push/generate against this query-only projection.
import { sql } from "drizzle-orm";
import { bigint, boolean, integer, jsonb, numeric, pgSchema, primaryKey, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const ptm = pgSchema("ptm");

export const adminAssignment = ptm.table("admin_assignment", {
	singleton: boolean("singleton").default(true).primaryKey(),
	account_id: bigint("account_id", { mode: "bigint" }).notNull(),
});

export const staffEligibility = ptm.table("staff_eligibility", {
	account_id: bigint("account_id", { mode: "bigint" }).primaryKey(),
	project_id: bigint("project_id", { mode: "bigint" }),
	target_role: text("target_role").notNull(),
});

export const participant = ptm.table("participant", {
	account_id: bigint("account_id", { mode: "bigint" }).notNull(),
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
}, (t) => [primaryKey({ columns: [t.account_id, t.project_id] })]);

export const account = ptm.table("account", {
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull().primaryKey(),
	issuer: text("issuer").notNull(),
	subject_ref: text("subject_ref").notNull(),
	display_name: text("display_name").notNull(),
	active: boolean("active").default(sql`true`).notNull(),
});

export const auditEvent = ptm.table("audit_event", {
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull().primaryKey(),
	project_id: bigint("project_id", { mode: "bigint" }),
	actor_id: bigint("actor_id", { mode: "bigint" }),
	process_name: text("process_name"),
	occurred_at: timestamp("occurred_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	recorded_at: timestamp("recorded_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	subject_kind: text("subject_kind").notNull(),
	subject_ref: text("subject_ref").notNull(),
	action: text("action").notNull(),
	changes: jsonb("changes").notNull(),
	reason: text("reason"),
});

export const blocker = ptm.table("blocker", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	owner_id: bigint("owner_id", { mode: "bigint" }).notNull(),
	cause: text("cause").notNull(),
	next_action: text("next_action").notNull(),
	opened_at: timestamp("opened_at", { withTimezone: true, mode: "string" }).notNull(),
	cleared_at: timestamp("cleared_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const businessDeadline = ptm.table("business_deadline", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	task_key: text("task_key").notNull(),
	source_ref: text("source_ref").notNull(),
	cutoff_at: timestamp("cutoff_at", { withTimezone: true, mode: "string" }).notNull(),
	zone_name: text("zone_name").notNull(),
	supersedes_id: bigint("supersedes_id", { mode: "bigint" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const commandReceipt = ptm.table("command_receipt", {
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull().primaryKey(),
	project_id: bigint("project_id", { mode: "bigint" }),
	actor_id: bigint("actor_id", { mode: "bigint" }).notNull(),
	operation: text("operation").notNull(),
	attempt: uuid("attempt").notNull(),
	input_fingerprint: text("input_fingerprint").notNull(),
	result_ref: text("result_ref").notNull(),
	committed_at: timestamp("committed_at", { withTimezone: true, mode: "string" }).default(sql`now()`).notNull(),
});

export const division = ptm.table("division", {
	id: smallint("id").default(sql`1`).notNull().primaryKey(),
	hod_id: bigint("hod_id", { mode: "bigint" }).notNull(),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
});

export const escalation = ptm.table("escalation", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	incident_id: bigint("incident_id", { mode: "bigint" }).notNull(),
	raised_at: timestamp("raised_at", { withTimezone: true, mode: "string" }).notNull(),
	impact: text("impact").notNull(),
	decision_needed: text("decision_needed").notNull(),
	next_owner: bigint("next_owner", { mode: "bigint" }).notNull(),
	response: text("response"),
	responded_at: timestamp("responded_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const evidence = ptm.table("evidence", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	object_key: text("object_key").notNull(),
	uploader_id: bigint("uploader_id", { mode: "bigint" }).notNull(),
	kind: text("kind").notNull(),
	media_type: text("media_type").notNull(),
	bytes: bigint("bytes", { mode: "bigint" }).notNull(),
	status: text("status").notNull(),
	audience: text("audience").notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }),
	work_id: bigint("work_id", { mode: "bigint" }),
	post_id: bigint("post_id", { mode: "bigint" }),
	created_at: timestamp("created_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.object_key] })]);

export const firstOffer = ptm.view("first_offer", {
	project_id: bigint("project_id", { mode: "bigint" }),
	case_id: bigint("case_id", { mode: "bigint" }),
	offer_id: bigint("offer_id", { mode: "bigint" }),
	first_offered_at: timestamp("first_offered_at", { withTimezone: true, mode: "string" }),
	policy_version: integer("policy_version"),
}).existing();

export const incident = ptm.table("incident", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	title: text("title").notNull(),
	opened_at: timestamp("opened_at", { withTimezone: true, mode: "string" }).notNull(),
	owner_id: bigint("owner_id", { mode: "bigint" }),
	deadline_id: bigint("deadline_id", { mode: "bigint" }),
	impact: text("impact"),
	essential_task: boolean("essential_task"),
	workaround: text("workaround"),
	priority: text("priority"),
	confirmed_by: bigint("confirmed_by", { mode: "bigint" }),
	priority_reason: text("priority_reason"),
	cause_state: text("cause_state").default(sql`'unknown'::text`).notNull(),
	cause_ref: text("cause_ref"),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const notice = ptm.table("notice", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	event_id: bigint("event_id", { mode: "bigint" }).notNull(),
	recipient_id: bigint("recipient_id", { mode: "bigint" }).notNull(),
	purpose: text("purpose").notNull(),
	posted_at: timestamp("posted_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	read_at: timestamp("read_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.event_id, t.recipient_id, t.purpose] })]);

export const obligation = ptm.table("obligation", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	event_id: bigint("event_id", { mode: "bigint" }).notNull(),
	owner_id: bigint("owner_id", { mode: "bigint" }).notNull(),
	purpose: text("purpose").notNull(),
	next_action: text("next_action").notNull(),
	due_at: timestamp("due_at", { withTimezone: true, mode: "string" }),
	resolved_at: timestamp("resolved_at", { withTimezone: true, mode: "string" }),
	handover_ref: text("handover_ref"),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const outboxJob = ptm.table("outbox_job", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	event_id: bigint("event_id", { mode: "bigint" }).notNull(),
	kind: text("kind").notNull(),
	target_ref: text("target_ref").notNull(),
	state: text("state").default(sql`'pending'::text`).notNull(),
	run_after: timestamp("run_after", { withTimezone: true, mode: "string" }).default(sql`now()`).notNull(),
	attempts: integer("attempts").default(sql`0`).notNull(),
	claim_id: uuid("claim_id"),
	lease_until: timestamp("lease_until", { withTimezone: true, mode: "string" }),
	last_error_code: text("last_error_code"),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const policyVersion = ptm.table("policy_version", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	version: integer("version").notNull(),
	effective_at: timestamp("effective_at", { withTimezone: true, mode: "string" }).notNull(),
	zone_name: text("zone_name").notNull(),
	settings: jsonb("settings").notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.version] })]);

export const post = ptm.table("post", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }),
	work_id: bigint("work_id", { mode: "bigint" }),
	author_id: bigint("author_id", { mode: "bigint" }).notNull(),
	audience: text("audience").notNull(),
	body: text("body").notNull(),
	published_at: timestamp("published_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const project = ptm.table("project", {
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull().primaryKey(),
	division_id: smallint("division_id").default(sql`1`).notNull(),
	code: text("code").notNull(),
	name: text("name").notNull(),
	purpose: text("purpose").notNull(),
	zone_name: text("zone_name").notNull(),
	state: text("state").notNull(),
	pm_id: bigint("pm_id", { mode: "bigint" }),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
});

export const projectMember = ptm.table("project_member", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	account_id: bigint("account_id", { mode: "bigint" }).notNull(),
	state: text("state").notNull(),
	changed_at: timestamp("changed_at", { withTimezone: true, mode: "string" }).default(sql`now()`).notNull(),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.account_id] })]);

export const publication = ptm.table("publication", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	incident_id: bigint("incident_id", { mode: "bigint" }),
	note_id: bigint("note_id", { mode: "bigint" }),
	reviewed_text: text("reviewed_text").notNull(),
	approved_by: bigint("approved_by", { mode: "bigint" }).notNull(),
	published_at: timestamp("published_at", { withTimezone: true, mode: "string" }).notNull(),
	withdrawn_at: timestamp("withdrawn_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const publicationFollower = ptm.table("publication_follower", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	publication_id: bigint("publication_id", { mode: "bigint" }).notNull(),
	account_id: bigint("account_id", { mode: "bigint" }).notNull(),
	removed_at: timestamp("removed_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.publication_id, t.account_id] })]);

export const recoveryCase = ptm.table("recovery_case", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	incident_id: bigint("incident_id", { mode: "bigint" }),
	incident_key: bigint("incident_key", { mode: "bigint" }).generatedAlwaysAs(sql`COALESCE(incident_id, (0)::bigint)`).notNull(),
	requester_id: bigint("requester_id", { mode: "bigint" }).notNull(),
	task_key: text("task_key").notNull(),
	eligible: boolean("eligible").notNull(),
	exclusion_reason: text("exclusion_reason"),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const recoveryEvent = ptm.table("recovery_event", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	case_id: bigint("case_id", { mode: "bigint" }).notNull(),
	offer_id: bigint("offer_id", { mode: "bigint" }),
	kind: text("kind").notNull(),
	actor_id: bigint("actor_id", { mode: "bigint" }).notNull(),
	source: text("source").notNull(),
	occurred_at: timestamp("occurred_at", { withTimezone: true, mode: "string" }).notNull(),
	reason: text("reason"),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const releaseAudience = ptm.table("release_audience", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	requester_id: bigint("requester_id", { mode: "bigint" }).notNull(),
	available_at: timestamp("available_at", { withTimezone: true, mode: "string" }),
	late_evidence_ref: text("late_evidence_ref"),
}, (t) => [primaryKey({ columns: [t.project_id, t.work_id, t.requester_id] })]);

export const remedyNote = ptm.table("remedy_note", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	symptom: text("symptom").notNull(),
	module_name: text("module_name"),
	product_version: text("product_version"),
	remedy: text("remedy").notNull(),
	cause_ref: text("cause_ref"),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const remedyOffer = ptm.table("remedy_offer", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	link_id: bigint("link_id", { mode: "bigint" }).notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }).notNull(),
	requester_id: bigint("requester_id", { mode: "bigint" }).notNull(),
	case_id: bigint("case_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }),
	remedy_version: text("remedy_version").notNull(),
	post_id: bigint("post_id", { mode: "bigint" }).notNull(),
	audience: text("audience").generatedAlwaysAs(sql`'requester'::text`).notNull(),
	policy_version: integer("policy_version").notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const repeatReview = ptm.table("repeat_review", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	incident_id: bigint("incident_id", { mode: "bigint" }).notNull(),
	prior_note_id: bigint("prior_note_id", { mode: "bigint" }).notNull(),
	owner_id: bigint("owner_id", { mode: "bigint" }).notNull(),
	next_review_at: timestamp("next_review_at", { withTimezone: true, mode: "string" }).notNull(),
	reviewed_at: timestamp("reviewed_at", { withTimezone: true, mode: "string" }),
	prevention_decision: text("prevention_decision"),
}, (t) => [primaryKey({ columns: [t.project_id, t.incident_id] })]);

export const reportRevision = ptm.table("report_revision", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	series_key: text("series_key").notNull(),
	revision: integer("revision").notNull(),
	policy_version: integer("policy_version").notNull(),
	period_start: timestamp("period_start", { withTimezone: true, mode: "string" }).notNull(),
	period_end: timestamp("period_end", { withTimezone: true, mode: "string" }).notNull(),
	as_of: timestamp("as_of", { withTimezone: true, mode: "string" }).notNull(),
	published_at: timestamp("published_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	source_ref: text("source_ref").notNull(),
	figures: jsonb("figures").notNull(),
	correction_reason: text("correction_reason"),
}, (t) => [primaryKey({ columns: [t.project_id, t.series_key, t.revision] })]);

export const retentionHold = ptm.table("retention_hold", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	subject_kind: text("subject_kind").notNull(),
	subject_ref: text("subject_ref").notNull(),
	authority_ref: text("authority_ref").notNull(),
	imposed_at: timestamp("imposed_at", { withTimezone: true, mode: "string" }).notNull(),
	released_at: timestamp("released_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const scopeChange = ptm.table("scope_change", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	sprint_id: bigint("sprint_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	action: text("action").notNull(),
	estimate_after: numeric("estimate_after", { precision: 10, scale: 2 }),
	changed_at: timestamp("changed_at", { withTimezone: true, mode: "string" }).notNull(),
	actor_id: bigint("actor_id", { mode: "bigint" }).notNull(),
	reason: text("reason").notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const serviceTarget = ptm.table("service_target", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }).notNull(),
	kind: text("kind").notNull(),
	policy_version: integer("policy_version").notNull(),
	due_at: timestamp("due_at", { withTimezone: true, mode: "string" }).notNull(),
	satisfied_at: timestamp("satisfied_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.ticket_id, t.kind] })]);

export const sprint = ptm.table("sprint", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	goal: text("goal").notNull(),
	starts_at: timestamp("starts_at", { withTimezone: true, mode: "string" }).notNull(),
	planned_end_at: timestamp("planned_end_at", { withTimezone: true, mode: "string" }).notNull(),
	zone_name: text("zone_name").notNull(),
	capacity: numeric("capacity", { precision: 10, scale: 2 }).notNull(),
	unit: text("unit").notNull(),
	state: text("state").notNull(),
	closed_at: timestamp("closed_at", { withTimezone: true, mode: "string" }),
	goal_result: text("goal_result"),
	explanation: text("explanation"),
	improvement: text("improvement"),
	improvement_owner: bigint("improvement_owner", { mode: "bigint" }),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const sprintScope = ptm.table("sprint_scope", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	sprint_id: bigint("sprint_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	admission: text("admission").notNull(),
	admitted_at: timestamp("admitted_at", { withTimezone: true, mode: "string" }).notNull(),
	initial_estimate: numeric("initial_estimate", { precision: 10, scale: 2 }),
	membership: text("membership").notNull(),
	close_outcome: text("close_outcome"),
}, (t) => [primaryKey({ columns: [t.project_id, t.sprint_id, t.work_id] })]);

export const subscription = ptm.table("subscription", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	account_id: bigint("account_id", { mode: "bigint" }).notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }),
	work_id: bigint("work_id", { mode: "bigint" }),
	removed_at: timestamp("removed_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const ticket = ptm.table("ticket", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	public_ref: text("public_ref").notNull(),
	requester_id: bigint("requester_id", { mode: "bigint" }).notNull(),
	received_at: timestamp("received_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	origin: text("origin").default(sql`'portal'::text`).notNull(),
	category: text("category").notNull(),
	description: text("description"),
	recording_key: text("recording_key"),
	impact: text("impact"),
	module_name: text("module_name"),
	product_version: text("product_version"),
	error_ref: text("error_ref"),
	state: text("state").default(sql`'new'::text`).notNull(),
	resume_state: text("resume_state"),
	review_at: timestamp("review_at", { withTimezone: true, mode: "string" }),
	next_step: text("next_step").notNull(),
	disposition_reason: text("disposition_reason"),
	rating: text("rating"),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
	recording_kind: text("recording_kind").generatedAlwaysAs(sql`'audio'::text`).notNull(),
	recording_status: text("recording_status").generatedAlwaysAs(sql`'clean'::text`).notNull(),
	recording_audience: text("recording_audience").generatedAlwaysAs(sql`'requester'::text`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const ticketLink = ptm.table("ticket_link", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }).notNull(),
	requester_id: bigint("requester_id", { mode: "bigint" }).notNull(),
	incident_id: bigint("incident_id", { mode: "bigint" }),
	incident_key: bigint("incident_key", { mode: "bigint" }).generatedAlwaysAs(sql`COALESCE(incident_id, (0)::bigint)`).notNull(),
	case_id: bigint("case_id", { mode: "bigint" }),
	linked_at: timestamp("linked_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	ended_at: timestamp("ended_at", { withTimezone: true, mode: "string" }),
	reason: text("reason").notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const ticketWork = ptm.table("ticket_work", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	ticket_id: bigint("ticket_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.ticket_id, t.work_id] })]);

export const workItem = ptm.table("work_item", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	id: bigint("id", { mode: "bigint" }).generatedByDefaultAsIdentity().notNull(),
	parent_id: bigint("parent_id", { mode: "bigint" }),
	incident_id: bigint("incident_id", { mode: "bigint" }),
	title: text("title").notNull(),
	kind: text("kind").notNull(),
	expected_outcome: text("expected_outcome"),
	owner_id: bigint("owner_id", { mode: "bigint" }),
	priority: text("priority"),
	stage: text("stage").default(sql`'backlog'::text`).notNull(),
	backlog_rank: bigint("backlog_rank", { mode: "bigint" }),
	estimate: numeric("estimate", { precision: 10, scale: 2 }),
	estimate_unit: text("estimate_unit"),
	tags: text("tags").array().default(sql`'{}'::text[]`).notNull(),
	created_at: timestamp("created_at", { withTimezone: true, mode: "string" }).default(sql`clock_timestamp()`).notNull(),
	due_at: timestamp("due_at", { withTimezone: true, mode: "string" }),
	first_started_at: timestamp("first_started_at", { withTimezone: true, mode: "string" }),
	ended_at: timestamp("ended_at", { withTimezone: true, mode: "string" }),
	cancel_reason: text("cancel_reason"),
	revision: bigint("revision", { mode: "bigint" }).default(sql`1`).notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.id] })]);

export const workRelation = ptm.table("work_relation", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	other_id: bigint("other_id", { mode: "bigint" }).notNull(),
	kind: text("kind").notNull(),
	removed_at: timestamp("removed_at", { withTimezone: true, mode: "string" }),
}, (t) => [primaryKey({ columns: [t.project_id, t.work_id, t.other_id, t.kind] })]);

export const workRelease = ptm.table("work_release", {
	project_id: bigint("project_id", { mode: "bigint" }).notNull(),
	work_id: bigint("work_id", { mode: "bigint" }).notNull(),
	approved_by: bigint("approved_by", { mode: "bigint" }).notNull(),
	accepted_at: timestamp("accepted_at", { withTimezone: true, mode: "string" }).notNull(),
	result_summary: text("result_summary").notNull(),
	evidence_ref: text("evidence_ref").notNull(),
	release_ref: text("release_ref"),
	audience_basis: text("audience_basis").notNull(),
}, (t) => [primaryKey({ columns: [t.project_id, t.work_id] })]);
