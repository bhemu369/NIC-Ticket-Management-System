-- NIC-PTM database checks through 0002 | PostgreSQL 18
-- Use an empty isolated development or disposable database after all migrations. No production data.
-- Fixture rows roll back. PostgreSQL identity sequences can still advance.
-- SQLSTATE 23503 = foreign key, 23505 = uniqueness, 23514 = invariant.
BEGIN;
SET LOCAL search_path = ptm, pg_catalog;
SET LOCAL TIME ZONE 'UTC';
SET CONSTRAINTS ALL IMMEDIATE;
DO $test$
DECLARE
    rel text;
    has_rows boolean;
    rejected integer := 0;
BEGIN
    FOR rel IN SELECT tablename FROM pg_tables WHERE schemaname = 'ptm' LOOP
        EXECUTE format('SELECT EXISTS (SELECT FROM ptm.%I)',rel) INTO has_rows;
        IF has_rows THEN
            RAISE EXCEPTION 'Use a fresh disposable database. Found data in %',rel;
        END IF;
    END LOOP;

    -- Identity, ownership and replay protection
    INSERT INTO account (id,issuer,subject_ref,display_name)
        SELECT i,'test','u'||i,'Person '||i FROM generate_series(1,14) i;
    INSERT INTO division(hod_id) values(1);
    INSERT INTO project(id,code,name,purpose,zone_name,state,pm_id)
        VALUES (1,'A','Alpha','Pilot','Asia/Kolkata','active',2),
            (2,'B','Beta','Check','Asia/Kolkata','active',3),
            (3,'C','Vacant','Coverage','UTC','vacant',null);
    INSERT INTO admin_assignment(account_id) VALUES (14);
    INSERT INTO staff_eligibility VALUES (2,1,'project_manager'), (4,1,'team_member'), (1,null,'hod');
    INSERT INTO participant VALUES (5,1);
    BEGIN
        INSERT INTO staff_eligibility VALUES (6,null,'team_member');
        RAISE EXCEPTION 'Missing staff scope accepted';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    IF has_schema_privilege('worker_user','auth','USAGE') OR
       has_table_privilege('app_user','ptm.admin_assignment','INSERT') OR
       has_table_privilege('app_user','ptm.participant','INSERT') THEN
        RAISE EXCEPTION 'Unexpected identity privileges';
    END IF;
    BEGIN
        INSERT INTO project(id,code,name,purpose,zone_name,state)
            VALUES (4,'D','Delta','Pilot','UTC','active');
        RAISE EXCEPTION 'Check 4 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO project_member(project_id,account_id,state)
        VALUES (1,4,'invited');
    UPDATE project_member SET state='active' WHERE project_id=1 AND account_id=4 AND revision=1;
    UPDATE project_member SET state='removed' WHERE project_id=1 AND account_id=4;
    BEGIN
        UPDATE project_member SET state='active' WHERE project_id=1 AND account_id=4;
        RAISE EXCEPTION 'Removal must invalidate the invitation';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    UPDATE project_member SET state='invited' WHERE project_id=1 AND account_id=4;
    UPDATE project_member SET state='active' WHERE project_id=1 AND account_id=4 AND revision=1;
    IF FOUND THEN RAISE EXCEPTION 'Stale invitation accepted'; END IF;
    UPDATE project_member SET state='active' WHERE project_id=1 AND account_id=4 AND revision=4;
    IF NOT FOUND THEN RAISE EXCEPTION 'Fresh invitation rejected'; END IF;
    BEGIN
        INSERT INTO project_member(project_id,account_id,state)
            VALUES (1,4,'invited');
        RAISE EXCEPTION 'Check 6 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;
    INSERT INTO policy_version
        VALUES (1,1,'2025-01-01','Asia/Kolkata','{}');
    INSERT INTO command_receipt(project_id,actor_id,operation,attempt,input_fingerprint,result_ref)
        VALUES (1,5,'submit','00000000-0000-0000-0000-000000000001','a','A-5');
    BEGIN
        INSERT INTO command_receipt(project_id,actor_id,operation,attempt,input_fingerprint,result_ref)
            VALUES (1,5,'submit','00000000-0000-0000-0000-000000000001','b','A-6');
        RAISE EXCEPTION 'Check 9 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;

    -- Intake, stable references and target dates
    INSERT INTO ticket(project_id,id,public_ref,requester_id,category,description,next_step,received_at)
        SELECT 1,i,'A-'||i,CASE WHEN i=13 THEN 5 ELSE i END,'bug','प्रपत्र failed','Wait','2025-01-02' FROM generate_series(5,14) i;
    BEGIN
        INSERT INTO ticket(project_id,id,public_ref,requester_id,category,description,next_step,received_at) values(3,99,'C-99',5,'bug','A','Wait','2025-01-02');
        RAISE EXCEPTION 'Check 11 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO ticket(project_id,id,public_ref,requester_id,category,description,next_step,received_at) values(1,99,'A-99',5,'bug','  ','Wait','2025-01-02');
        RAISE EXCEPTION 'Check 12 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        UPDATE ticket SET public_ref='Changed' WHERE id=5;
        RAISE EXCEPTION 'Check 13 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        UPDATE ticket SET state='waiting_requester' WHERE id=5;
        RAISE EXCEPTION 'Check 14 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO business_deadline(project_id,id,task_key,source_ref,cutoff_at,zone_name)
        VALUES (1,1,'file','Notice','2025-01-20','Asia/Kolkata');
    INSERT INTO incident(project_id,id,title,opened_at,deadline_id) VALUES(1,1,'form error','2025-01-02',1),
            (1,2,'other','2025-01-02',null);
    INSERT INTO escalation(project_id,incident_id,raised_at,impact,decision_needed,next_owner)
        VALUES (1,1,'2025-01-03','blocked','staff',1);
    INSERT INTO service_target(project_id,ticket_id,kind,policy_version,due_at)
        VALUES (1,5,'response',1,'2025-01-03');

    -- Case ownership, duplicate reports and reversible grouping
    INSERT INTO recovery_case(project_id,id,incident_id,requester_id,task_key,eligible)
        SELECT 1,i,1,i,'file',true FROM generate_series(5,12) i;
    BEGIN
        INSERT INTO recovery_case(project_id,id,incident_id,requester_id,task_key,eligible) values(1,20,1,5,'file',true);
        RAISE EXCEPTION 'Check 20 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
            VALUES (1,50,5,5,1,6,'2025-01-02','wrong person');
        RAISE EXCEPTION 'Check 21 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23503' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
            VALUES (1,50,5,5,2,5,'2025-01-02','wrong incident');
        RAISE EXCEPTION 'Check 22 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23503' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
            VALUES (1,50,5,5,null,5,'2025-01-02','bad direct');
        RAISE EXCEPTION 'Check 23 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23503' THEN rejected := rejected + 1;
    END;
    INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
        SELECT 1,i,i,CASE WHEN i=13 THEN 5 ELSE i END,1,CASE WHEN i=13 THEN 5 ELSE i END,'2025-01-02','confirmed' FROM generate_series(5,13) i;
    BEGIN
        INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
            VALUES (1,40,5,5,1,5,'2025-01-02','duplicate');
        RAISE EXCEPTION 'Check 25 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;
    INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
        VALUES (1,14,14,14,1,null,'2025-01-02','reviewed');
    BEGIN
        UPDATE ticket_link SET reason='rewritten' WHERE id=14;
        RAISE EXCEPTION 'Check 27 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    UPDATE ticket_link SET ended_at='2025-01-03' WHERE id=14;
    BEGIN
        DELETE FROM ticket_link WHERE id=14;
        RAISE EXCEPTION 'Check 29 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO recovery_case(project_id,id,requester_id,task_key,eligible) values(1,14,14,'direct',true);
    INSERT INTO ticket_link(project_id,id,ticket_id,requester_id,incident_id,case_id,linked_at,reason)
        VALUES (1,15,14,14,null,14,'2025-01-03','separate');
    IF (SELECT count(*) FROM ticket) <> 10 OR
       (SELECT count(*) FROM ticket_link WHERE incident_id=1 AND ended_at IS NULL) <> 9 OR
       (SELECT count(DISTINCT requester_id) FROM ticket_link WHERE incident_id=1 AND ended_at IS NULL) <> 8 THEN
        RAISE EXCEPTION 'Regrouping changed demand or impact';
    END IF;

    -- Work, blockers and project isolation
    INSERT INTO work_item(project_id,id,title,kind,stage,owner_id,incident_id,created_at,first_started_at) values(1,1,'Form','bug','awaiting_delivery',4,1,'2025-01-01','2025-01-03'),
            (1,2,'Investigate','task','ready',4,null,'2025-01-01',null),
            (2,3,'Other','support','backlog',null,null,'2025-01-01',null);
    INSERT INTO ticket_work
        SELECT 1,i,1 FROM generate_series(5,13) i;
    BEGIN
        INSERT INTO ticket_work VALUES(1,5,3);
        RAISE EXCEPTION 'Check 34 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23503' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO work_relation VALUES(1,1,1,'depends_on');
        RAISE EXCEPTION 'Check 35 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO work_relation VALUES(1,2,1,'depends_on');
    INSERT INTO blocker(project_id,work_id,owner_id,cause,next_action,opened_at,cleared_at)
        VALUES (1,1,4,'A','B','2025-01-03 01:00','2025-01-03 02:00');
    BEGIN
        UPDATE blocker SET cleared_at='2024-01-01';
        RAISE EXCEPTION 'Check 38 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;

    -- Protect sprint admission and first-start history
    INSERT INTO sprint(project_id,id,goal,starts_at,planned_end_at,zone_name,capacity,unit,state)
        SELECT 1,i,'Goal','2025-01-01','2025-01-15','Asia/Kolkata',60,'points','active' FROM generate_series(1,2) i;
    INSERT INTO sprint_scope(project_id,sprint_id,work_id,admission,admitted_at,initial_estimate,membership)
        VALUES (1,1,1,'planned','2025-01-01',5,'active');
    BEGIN
        INSERT INTO sprint_scope(project_id,sprint_id,work_id,admission,admitted_at,initial_estimate,membership)
            VALUES (1,2,1,'added','2025-01-03',5,'active');
        RAISE EXCEPTION 'Check 41 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;
    BEGIN
        UPDATE sprint_scope SET initial_estimate=6;
        RAISE EXCEPTION 'Check 42 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        UPDATE work_item SET first_started_at='2025-01-04' WHERE project_id=1 AND id=1;
        RAISE EXCEPTION 'Check 43 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO scope_change(project_id,sprint_id,work_id,action,changed_at,actor_id,reason)
        VALUES (1,1,1,'expedite','2025-01-02',2,'priority');

    -- Message separation and validation of optional recordings
    INSERT INTO post(project_id,id,ticket_id,author_id,audience,body,published_at)
        SELECT 1,i,i,2,'requester','Please retry','2025-01-05' FROM generate_series(5,14) i;
    INSERT INTO post(project_id,id,ticket_id,author_id,audience,body,published_at)
        VALUES (1,20,5,2,'internal','private','2025-01-05'), (1,21,5,2,'requester','Retry again','2025-01-07');
    BEGIN
        UPDATE post SET audience='requester' WHERE id=20;
        RAISE EXCEPTION 'Check 47 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO subscription(project_id,account_id,work_id) values(1,4,1);
    INSERT INTO evidence(project_id,object_key,uploader_id,kind,media_type,bytes,status,audience,ticket_id) VALUES(1,'draft',5,'audio','audio/ogg',123,'pending','requester',5);
    BEGIN
        UPDATE ticket SET recording_key='draft' WHERE id=5;
        RAISE EXCEPTION 'Check 50 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23503' THEN rejected := rejected + 1;
    END;
    UPDATE evidence SET status='clean' WHERE object_key='draft';
    UPDATE ticket SET recording_key='draft' WHERE id=5;
    BEGIN
        UPDATE ticket SET recording_key='draft' WHERE id=6;
        RAISE EXCEPTION 'Check 53 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23503' THEN rejected := rejected + 1;
    END;

    -- Partial access, invitations and one delivery
    INSERT INTO work_release values(1,1,2,'2025-01-04','Fixed','proof','v1','explicit');
    INSERT INTO release_audience
        SELECT 1,1,i,null FROM generate_series(5,12)i;
    BEGIN
        UPDATE release_audience set available_at='2100-01-01' WHERE requester_id=5;
        RAISE EXCEPTION 'Check 56 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    UPDATE release_audience set available_at='2025-01-04 12:00' WHERE requester_id<=7;
    BEGIN
        UPDATE work_item SET stage='delivered',ended_at='2025-01-05' WHERE id=1;
        RAISE EXCEPTION 'Check 58 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
            VALUES (1,40,8,8,8,8,1,'v1',8,1);
        RAISE EXCEPTION 'Check 59 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
            VALUES (1,40,5,5,5,5,1,'v1',20,1);
        RAISE EXCEPTION 'Check 60 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
        SELECT 1,i,i,i,i,i,1,'v1',i,1 from generate_series(5,7)i;
    BEGIN
        INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
            VALUES (1,44,5,5,5,5,1,'v1',21,1);
        RAISE EXCEPTION 'Check 62 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;
    IF (SELECT count(*) FROM remedy_offer) <> 3 THEN
        RAISE EXCEPTION 'Partial release must have three offers';
    END IF;
    UPDATE release_audience SET available_at='2025-01-04 13:00' WHERE requester_id>7;
    UPDATE work_item SET stage='delivered',ended_at='2025-01-05' WHERE id=1;
    BEGIN
        INSERT INTO release_audience(project_id,work_id,requester_id) VALUES(1,1,13);
        RAISE EXCEPTION 'Check 65 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        UPDATE work_item SET stage='in_progress',ended_at=null WHERE id=1;
        RAISE EXCEPTION 'Check 66 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
        SELECT 1,i,i,i,i,i,1,'v1',i,1 from generate_series(8,12)i;
    INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
        VALUES (1,41,5,5,5,5,1,'v2',21,1);
    INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
        VALUES (1,42,15,14,14,14,null,'direct-v1',14,1);

    -- Private outcomes and the observation boundary
    BEGIN
        INSERT INTO recovery_event(project_id,case_id,offer_id,kind,actor_id,source,occurred_at) values(1,5,5,'success',6,'requester','2025-01-06');
        RAISE EXCEPTION 'Check 70 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO recovery_event(project_id,case_id,offer_id,kind,actor_id,source,occurred_at) values(1,5,5,'success',5,'pm','2025-01-06');
        RAISE EXCEPTION 'Check 71 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO recovery_event(project_id,case_id,offer_id,kind,actor_id,source,occurred_at)
        SELECT 1,i,i,'success',i,'requester','2025-01-12' from generate_series(5,10)i;
    INSERT INTO recovery_event(project_id,case_id,offer_id,kind,actor_id,source,occurred_at) values(1,11,11,'failure',11,'requester','2025-01-08'),
            (1,12,12,'success',12,'requester','2025-01-14');
    IF (SELECT count(*) FROM first_offer WHERE case_id <= 12 AND first_offered_at = '2025-01-05') <> 8 OR
       (SELECT count(*) FROM recovery_event e JOIN first_offer f USING (project_id,case_id)
        WHERE e.kind='success' AND e.occurred_at <= f.first_offered_at + interval '7 days') <> 6 OR
       (SELECT count(*) FROM recovery_event WHERE kind='success') <> 7 THEN
        RAISE EXCEPTION 'Unexpected first offer, boundary count or live count';
    END IF;

    -- A ninth person can receive the delivered fix with separate proof of access.
    BEGIN
        INSERT INTO release_audience VALUES (1,1,13,'2025-01-06','no-linked-ticket');
        RAISE EXCEPTION 'Unexpected unlinked late access';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO ticket_work VALUES (1,14,1);
    BEGIN
        INSERT INTO release_audience VALUES (1,1,14,'2025-01-04','too-early');
        RAISE EXCEPTION 'Late access predates delivery';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO release_audience VALUES (1,1,14,'2025-01-06','proof-14');
    BEGIN
        UPDATE release_audience SET late_evidence_ref=null WHERE requester_id=14;
        RAISE EXCEPTION 'Late access became original coverage';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    UPDATE work_item SET revision=revision+1 WHERE project_id=1 AND id=1;
    INSERT INTO post(project_id,id,ticket_id,author_id,audience,body,published_at)
        VALUES (1,22,14,2,'requester','Retry the fix','2025-01-07');
    INSERT INTO remedy_offer(project_id,id,link_id,ticket_id,requester_id,case_id,work_id,remedy_version,post_id,policy_version)
        VALUES (1,43,15,14,14,14,1,'v1',22,1);
    IF (SELECT count(*) FROM release_audience WHERE late_evidence_ref IS NULL) <> 8
       OR (SELECT count(*) FROM work_item WHERE stage='delivered' AND ended_at='2025-01-05') <> 1
       OR (SELECT first_offered_at FROM first_offer WHERE case_id=14) <> '2025-01-05' THEN
        RAISE EXCEPTION 'Late confirmation changed the delivery or recovery baseline';
    END IF;

    -- Knowledge and recurrence
    INSERT INTO remedy_note(project_id,id,work_id,symptom,remedy,cause_ref)
        VALUES (1,1,1,'blocked','retry','x');
    UPDATE incident SET cause_state='confirmed', cause_ref='x' WHERE project_id=1;
    INSERT INTO repeat_review(project_id,incident_id,prior_note_id,owner_id,next_review_at)
        VALUES (1,2,1,2,'2025-02-01');
    INSERT INTO publication(project_id,id,note_id,reviewed_text,approved_by,published_at)
        VALUES (1,1,1,'Notice',2,'2025-01-07');
    INSERT INTO publication_follower VALUES(1,1,5);

    UPDATE work_relation SET removed_at=now();
    UPDATE subscription SET removed_at=now();
    UPDATE publication_follower SET removed_at=now();
    IF EXISTS (SELECT FROM work_relation WHERE removed_at IS NULL)
       OR EXISTS (SELECT FROM subscription WHERE removed_at IS NULL)
       OR EXISTS (SELECT FROM publication_follower WHERE removed_at IS NULL) THEN
        RAISE EXCEPTION 'Removed links remain active';
    END IF;
    UPDATE work_relation SET removed_at=NULL;
    UPDATE subscription SET removed_at=NULL;
    UPDATE publication_follower SET removed_at=NULL;
    IF (SELECT count(*) FROM work_relation WHERE removed_at IS NULL) <> 1
       OR (SELECT count(*) FROM subscription WHERE removed_at IS NULL) <> 1
       OR (SELECT count(*) FROM publication_follower WHERE removed_at IS NULL) <> 1 THEN
        RAISE EXCEPTION 'Reactivation must reuse each relationship';
    END IF;

    -- Audit, worker leases, notifications and report revisions
    INSERT INTO audit_event(id,project_id,actor_id,subject_kind,subject_ref,action,changes) VALUES(1,1,2,'release','1','approve','{}');
    BEGIN
        DELETE FROM audit_event;
        RAISE EXCEPTION 'Check 80 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO obligation(project_id,event_id,owner_id,purpose,next_action) VALUES(1,1,4,'work','check');
    INSERT INTO outbox_job(project_id,event_id,kind,target_ref) values(1,1,'notice','5');
    BEGIN
        UPDATE outbox_job set state='leased';
        RAISE EXCEPTION 'Check 83 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO notice(project_id,event_id,recipient_id,purpose) values(1,1,5,'retry');
    BEGIN
        INSERT INTO notice(project_id,event_id,recipient_id,purpose) values(1,1,5,'retry');
        RAISE EXCEPTION 'Check 85 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23505' THEN rejected := rejected + 1;
    END;
    INSERT INTO report_revision(project_id,series_key,revision,policy_version,period_start,period_end,as_of,source_ref,figures)
        VALUES (1,'K04jan',1,1,'2025-01-01','2025-02-01','2025-02-10','sample','{}');
    BEGIN
        UPDATE report_revision SET figures='{}';
        RAISE EXCEPTION 'Check 87 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    BEGIN
        INSERT INTO report_revision(project_id,series_key,revision,policy_version,period_start,period_end,as_of,source_ref,figures)
            VALUES (1,'K04jan',2,1,'2025-01-01','2025-02-01','2025-02-10','sample','{}');
        RAISE EXCEPTION 'Check 88 accepted an invalid write';
    EXCEPTION WHEN SQLSTATE '23514' THEN rejected := rejected + 1;
    END;
    INSERT INTO retention_hold(project_id,subject_kind,subject_ref,authority_ref,imposed_at)
        VALUES (1,'ticket','A-5','sample','2025-01-14');

    FOR rel IN SELECT tablename FROM pg_tables WHERE schemaname = 'ptm' LOOP
        EXECUTE format('SELECT EXISTS (SELECT FROM ptm.%I)',rel) INTO has_rows;
        IF NOT has_rows THEN RAISE EXCEPTION 'Fixture missed %',rel; END IF;
    END LOOP;
    IF rejected <> 42 THEN RAISE EXCEPTION 'Unexpected rejection count %', rejected; END IF;
    RAISE NOTICE 'PASS. 42 expected rejections and all aggregate checks passed.';
END
$test$;
ROLLBACK;
