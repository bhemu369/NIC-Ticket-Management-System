CREATE SCHEMA auth;
REVOKE ALL ON SCHEMA auth FROM PUBLIC;
CREATE TABLE auth."user" (
    id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE,
    "emailVerified" boolean NOT NULL DEFAULT false, image text,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE auth.session (
    id text PRIMARY KEY, token text NOT NULL UNIQUE, "expiresAt" timestamptz NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
    "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES auth."user"(id) ON DELETE CASCADE
);
CREATE INDEX auth_session_user ON auth.session ("userId");
CREATE TABLE auth.account (
    id text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL,
    "userId" text NOT NULL REFERENCES auth."user"(id) ON DELETE CASCADE,
    "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz,
    "refreshTokenExpiresAt" timestamptz, scope text, password text,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
    UNIQUE ("providerId","accountId")
);
CREATE INDEX auth_account_user ON auth.account ("userId");
CREATE TABLE auth.verification (
    id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL, "expiresAt" timestamptz NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_verification_identifier ON auth.verification (identifier);
CREATE TABLE auth.reset_request (
    digest text PRIMARY KEY, user_id text NOT NULL REFERENCES auth."user"(id),
    issued_at timestamptz NOT NULL DEFAULT clock_timestamp(), consumed boolean NOT NULL DEFAULT false
);
CREATE INDEX auth_reset_user ON auth.reset_request (user_id, issued_at);
CREATE TABLE ptm.admin_assignment (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    account_id bigint NOT NULL REFERENCES ptm.account
);
CREATE TABLE ptm.staff_eligibility (
    account_id bigint PRIMARY KEY REFERENCES ptm.account,
    project_id bigint REFERENCES ptm.project,
    target_role text NOT NULL CHECK (target_role IN ('hod','project_manager','team_member')),
    CHECK ((target_role = 'hod') = (project_id IS NULL))
);
CREATE TABLE ptm.participant (
    account_id bigint REFERENCES ptm.account, project_id bigint REFERENCES ptm.project,
    PRIMARY KEY (account_id, project_id)
);
