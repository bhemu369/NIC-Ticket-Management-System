-- Preserve existing memberships. Each new invitation needs the invitee's acceptance.
ALTER TABLE ptm.project_member ADD COLUMN revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0);
--> statement-breakpoint
CREATE FUNCTION ptm.check_membership_change() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, ptm AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.state <> 'invited' THEN
            RAISE EXCEPTION 'Membership starts with an invitation' USING ERRCODE = '23514';
        END IF;
        NEW.revision := 1;
    ELSE
        IF (NEW.project_id, NEW.account_id) IS DISTINCT FROM (OLD.project_id, OLD.account_id)
           OR NOT ((OLD.state = 'invited' AND NEW.state IN ('active','removed'))
                OR (OLD.state = 'active' AND NEW.state = 'removed')
                OR (OLD.state = 'removed' AND NEW.state = 'invited')) THEN
            RAISE EXCEPTION 'Invalid membership transition' USING ERRCODE = '23514';
        END IF;
        NEW.revision := OLD.revision + 1;
    END IF;
    NEW.changed_at := clock_timestamp();
    RETURN NEW;
END $$;
--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION ptm.check_membership_change() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER membership_change BEFORE INSERT OR UPDATE ON ptm.project_member
    FOR EACH ROW EXECUTE FUNCTION ptm.check_membership_change();
--> statement-breakpoint
-- Reactivate the existing unique row. Audit events retain every change.
ALTER TABLE ptm.work_relation ADD COLUMN removed_at timestamptz;
--> statement-breakpoint
ALTER TABLE ptm.subscription ADD COLUMN removed_at timestamptz;
--> statement-breakpoint
ALTER TABLE ptm.publication_follower ADD COLUMN removed_at timestamptz;
--> statement-breakpoint
-- A late confirmation records access separately from the original delivery population.
ALTER TABLE ptm.release_audience ADD COLUMN late_evidence_ref text
    CHECK (late_evidence_ref IS NULL OR (btrim(late_evidence_ref) <> '' AND available_at IS NOT NULL));
--> statement-breakpoint
CREATE OR REPLACE FUNCTION ptm.check_availability() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, ptm AS $$
DECLARE
    work_stage text;
    finished_at timestamptz;
BEGIN
    IF TG_OP = 'UPDATE' AND (
        (NEW.project_id,NEW.work_id,NEW.requester_id,NEW.late_evidence_ref) IS DISTINCT FROM
        (OLD.project_id,OLD.work_id,OLD.requester_id,OLD.late_evidence_ref)
        OR (OLD.available_at IS NOT NULL AND NEW.available_at IS DISTINCT FROM OLD.available_at)
    ) THEN
        RAISE EXCEPTION 'Preserve audience, evidence and first availability' USING ERRCODE = '23514';
    END IF;

    SELECT stage, ended_at INTO work_stage, finished_at FROM work_item
     WHERE project_id = NEW.project_id AND id = NEW.work_id FOR UPDATE;
    IF TG_OP = 'INSERT' THEN
        IF NEW.late_evidence_ref IS NULL THEN
            IF work_stage IN ('delivered','cancelled') THEN
                RAISE EXCEPTION 'Cannot extend the original terminal audience' USING ERRCODE = '23514';
            END IF;
        ELSIF work_stage IS DISTINCT FROM 'delivered' OR NEW.available_at < finished_at
           OR NOT EXISTS (
                SELECT FROM ticket_work tw
                JOIN ticket_link l USING (project_id, ticket_id)
                JOIN recovery_case c ON c.project_id = l.project_id AND c.id = l.case_id
                WHERE tw.project_id = NEW.project_id AND tw.work_id = NEW.work_id
                  AND l.requester_id = NEW.requester_id AND l.ended_at IS NULL AND c.eligible
           ) THEN
            RAISE EXCEPTION 'Late access requires delivered work and an eligible linked case' USING ERRCODE = '23514';
        END IF;
    END IF;
    IF NEW.available_at > clock_timestamp() OR
       (NEW.available_at IS NOT NULL AND NEW.available_at < (
           SELECT accepted_at FROM work_release WHERE project_id=NEW.project_id AND work_id=NEW.work_id
       )) THEN
        RAISE EXCEPTION 'Invalid availability time' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END $$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION ptm.check_delivery() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, ptm AS $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM work_release r
         WHERE r.project_id = NEW.project_id AND r.work_id = NEW.id
           AND r.accepted_at <= NEW.ended_at AND NEW.ended_at <= clock_timestamp()
    ) OR EXISTS (
        SELECT FROM release_audience a
         WHERE a.project_id = NEW.project_id AND a.work_id = NEW.id
           AND a.late_evidence_ref IS NULL
           AND (a.available_at IS NULL OR a.available_at > NEW.ended_at)
    ) THEN
        RAISE EXCEPTION 'Delivery requires acceptance and full original availability'
            USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
END $$;
