import { test } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { createWorkspaceStore } from "../../src/store/store.ts";
import { commandStatusChanged } from "../../src/store/workspaceSlice.ts";

test("PB-05: each workspace owns its pending UI state", () => {
  const first = createWorkspaceStore();
  const second = createWorkspaceStore();
  first.dispatch(commandStatusChanged("checking"));
  assert.deepEqual(first.getState(), {workspace:{commandStatus:"checking"}});
  assert.deepEqual(second.getState(), {workspace:{commandStatus:"idle"}});
  first.dispatch(commandStatusChanged("idle"));
  assert.deepEqual(first.getState(), second.getState());
});

test("PB-05: Axios reconciles an interrupted write without replaying it", async t => {
  const calls = [];
  const attempt = crypto.randomUUID();
  const command = {attempt, operationId:"provisionStaffAccount", projectId:"7"};
  const receipt = {...command, resultRef:"9", resourcePath:null, committedAt:new Date().toISOString(), replayed:true};
  let lookup = () => receipt;
  const originalAdapter = axios.defaults.adapter;
  t.after(() => { axios.defaults.adapter = originalAdapter; });
  axios.defaults.adapter = async config => {
    calls.push(config.method);
    assert.equal(config.baseURL, "/api/v1");
    assert.equal(config.timeout, 15_000);
    if (config.method === "post") {
      assert.equal(config.headers.get("Idempotency-Key"), attempt);
      throw new axios.AxiosError("Disconnected", "ERR_NETWORK");
    }
    assert.equal(config.url, "/command-receipts/"+attempt);
    assert.deepEqual(config.params, {operationId:command.operationId, projectId:"7"});
    return {data:await lookup(), status:200, headers:{}, config};
  };
  const { submitCommand } = await import("../../src/lib/api/commands.ts");
  const submit = (signal = new AbortController().signal) =>
    submitCommand("/admin/accounts", command, {projectId:"7"}, signal, () => calls.push("checking"));

  assert.deepEqual(await submit(), {kind:"confirmed", receipt});
  assert.deepEqual(calls, ["post","checking","get"]);
  lookup = () => ({...receipt, projectId:"8"});
  assert.equal((await submit()).kind, "uncertain");
  lookup = () => { throw new axios.AxiosError("Missing", "ERR_BAD_REQUEST", undefined, undefined, {status:404}); };
  assert.equal((await submit()).kind, "uncertain");
  lookup = () => { throw new axios.AxiosError("Denied", "ERR_BAD_REQUEST", undefined, undefined, {status:403}); };
  assert.equal((await submit()).kind, "accessLost");

  const controller = new AbortController();
  lookup = () => {
    controller.abort();
    return receipt;
  };
  assert.equal((await submit(controller.signal)).kind, "cancelled");
  assert.deepEqual(calls, Array(5).fill(["post","checking","get"]).flat());
});
