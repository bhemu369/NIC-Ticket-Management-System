-- Run after migrations, as the database owner, on the intended branch.
-- Both non-admin login roles must already exist; no secrets belong here.
GRANT USAGE ON SCHEMA ptm TO app_user, worker_user;
GRANT SELECT ON ALL TABLES IN SCHEMA ptm TO app_user, worker_user;
GRANT USAGE ON SCHEMA auth TO app_user;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA auth TO app_user;
GRANT DELETE ON auth.session, auth.verification TO app_user;
GRANT INSERT ON ptm.staff_eligibility TO app_user;

-- Web business commands; history and receipts are append-only.
GRANT INSERT ON ptm.account, ptm.division, ptm.project, ptm.project_member,
    ptm.policy_version, ptm.audit_event, ptm.command_receipt, ptm.ticket,
    ptm.business_deadline, ptm.incident, ptm.service_target, ptm.escalation,
    ptm.recovery_case, ptm.ticket_link, ptm.work_item, ptm.ticket_work,
    ptm.work_relation, ptm.blocker, ptm.sprint, ptm.sprint_scope,
    ptm.scope_change, ptm.post, ptm.subscription, ptm.evidence,
    ptm.work_release, ptm.release_audience, ptm.remedy_offer, ptm.recovery_event,
    ptm.remedy_note, ptm.repeat_review, ptm.publication, ptm.publication_follower,
    ptm.obligation, ptm.outbox_job, ptm.notice, ptm.report_revision,
    ptm.retention_hold TO app_user;
GRANT UPDATE ON ptm.account, ptm.division, ptm.project, ptm.project_member,
    ptm.ticket, ptm.incident, ptm.service_target, ptm.escalation, ptm.recovery_case,
    ptm.ticket_link, ptm.work_item, ptm.ticket_work, ptm.work_relation, ptm.blocker,
    ptm.sprint, ptm.sprint_scope, ptm.subscription, ptm.evidence,
    ptm.release_audience, ptm.remedy_note, ptm.repeat_review, ptm.publication,
    ptm.publication_follower, ptm.obligation, ptm.retention_hold TO app_user;
GRANT UPDATE (read_at) ON ptm.notice TO app_user;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA ptm TO app_user;

-- Worker: claims, clock/escalation decisions, validation, notices and reports.
-- Review any additional scheduled command privilege alongside its implementation.
GRANT INSERT ON ptm.audit_event, ptm.command_receipt, ptm.escalation,
    ptm.obligation, ptm.outbox_job, ptm.notice, ptm.report_revision TO worker_user;
GRANT UPDATE ON ptm.service_target, ptm.escalation, ptm.obligation,
    ptm.outbox_job, ptm.evidence TO worker_user;
-- FOR UPDATE requires UPDATE on at least one column; workers follow project lock order.
GRANT UPDATE (revision) ON ptm.project, ptm.division TO worker_user;
GRANT USAGE ON SEQUENCE ptm.audit_event_id_seq, ptm.command_receipt_id_seq,
    ptm.escalation_id_seq, ptm.obligation_id_seq, ptm.outbox_job_id_seq TO worker_user;

-- No DELETE, TRUNCATE, schema CREATE, owner membership, or migration journal
-- grants. Revisit individual permissions as new handlers are implemented.
