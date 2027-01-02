import assert from "node:assert/strict";
import { test } from "node:test";
import { closeObjectStorage, getObjectStorage } from "../../src/lib/storage/client.ts";
import { developmentTarget } from "../../src/config/neon-target.ts";

const variableNames = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
  "NEON_BRANCH",
  "NEON_BRANCH_ID",
  "NODE_ENV",
];

function withEnvironment(values, callback) {
  const previous = new Map(variableNames.map((name) => [name, process.env[name]]));
  try {
    for (const name of variableNames) delete process.env[name];
    Object.assign(process.env, values);
    return callback();
  } finally {
    for (const name of variableNames) {
      if (previous.get(name) === undefined) delete process.env[name];
      else process.env[name] = previous.get(name);
    }
  }
}

const validStorageEnvironment = {
  AWS_ACCESS_KEY_ID: "synthetic-access-key",
  AWS_SECRET_ACCESS_KEY: "synthetic-secret-key",
  AWS_ENDPOINT_URL_S3: `https://${developmentTarget.branchId}.storage.c-6.ap-southeast-1.aws.neon.tech`,
  AWS_REGION: "ap-southeast-1",
  NEON_BRANCH: "development",
  NEON_BRANCH_ID: developmentTarget.branchId,
  NODE_ENV: "development",
};

test("evidence storage requires complete branch-scoped configuration", () => {
  assert.throws(
    () => withEnvironment({ NEON_BRANCH: "development" }, () => getObjectStorage()),
    /missing environment variables/,
  );

  assert.throws(
    () => withEnvironment({
      ...validStorageEnvironment,
      AWS_ENDPOINT_URL_S3: "http://not-private.example.test",
    }, () => getObjectStorage()),
    /branch-scoped HTTPS Neon storage configuration/,
  );

  assert.throws(
    () => withEnvironment({
      ...validStorageEnvironment,
      NEON_BRANCH_ID: "br-unrelated",
    }, () => getObjectStorage()),
    /branch-scoped HTTPS Neon storage configuration/,
  );

  assert.throws(
    () => withEnvironment({
      ...validStorageEnvironment,
      NODE_ENV: "development",
      NEON_BRANCH: "production",
    }, () => getObjectStorage()),
    /branch-scoped HTTPS Neon storage configuration/,
  );
});

test("valid evidence storage configuration creates a server-side client", () => {
  withEnvironment(validStorageEnvironment, () => {
    assert.ok(getObjectStorage());
    closeObjectStorage();
  });
});
