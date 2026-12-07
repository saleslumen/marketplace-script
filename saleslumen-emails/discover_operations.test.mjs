import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const appDir = dirname(fileURLToPath(import.meta.url));

const OPERATION_ID = "550e8400-e29b-41d4-a716-446655440000";
const OPERATION_NAME = `operations/${OPERATION_ID}`;

const PENDING_OPERATION = {
  name: "operations/00000000-0000-4000-8000-000000000001",
  done: false,
};

const SUCCESS_OPERATION = {
  name: OPERATION_NAME,
  done: true,
  response: {
    kind: "email-search",
    status: "success",
    data: {
      results: [
        {
          email: "ada@example.com",
          checkedAt: "2026-01-01T12:00:00Z",
        },
      ],
    },
  },
};

const NOT_FOUND_OPERATION = {
  name: OPERATION_NAME,
  done: true,
  response: {
    kind: "email-search",
    status: "not_found",
    data: {
      message: "No valid email addresses found",
      domain: "example.com",
      name: "Ada Lovelace",
    },
  },
};

function loadFunction(fileName, functionName) {
  const source = readFileSync(join(appDir, fileName), "utf8");
  const context = { Emails: {} };
  createContext(context);
  runInContext(source, context);
  return {
    fn: context[functionName],
    setEmails: (emails) => {
      context.Emails = emails;
    },
  };
}

test("findEmails forwards the same input object and returns pending Operation", async () => {
  const { fn, setEmails } = loadFunction("findEmails.js", "findEmails");
  let seen;
  setEmails({
    findEmails: async (input) => {
      seen = input;
      return PENDING_OPERATION;
    },
  });
  const input = {
    body: {
      domain: "example.com",
      name: "Ada Lovelace",
      request_id: "client-req-9f3c2a1b",
    },
  };
  const result = await fn(input);
  assert.equal(seen, input);
  assert.equal(result, PENDING_OPERATION);
});

test("getDiscoverOperation forwards the same input object and returns terminal success Operation", async () => {
  const { fn, setEmails } = loadFunction("getDiscoverOperation.js", "getDiscoverOperation");
  let seen;
  setEmails({
    getDiscoverOperation: async (input) => {
      seen = input;
      return SUCCESS_OPERATION;
    },
  });
  const input = { operation_id: OPERATION_ID };
  const result = await fn(input);
  assert.equal(seen, input);
  assert.equal(result, SUCCESS_OPERATION);
  assert.equal(result.response.status, "success");
});

test("getDiscoverOperation returns wire not_found response unchanged", async () => {
  const { fn, setEmails } = loadFunction("getDiscoverOperation.js", "getDiscoverOperation");
  setEmails({
    getDiscoverOperation: async () => NOT_FOUND_OPERATION,
  });
  const result = await fn({ operation_id: OPERATION_ID });
  assert.equal(result, NOT_FOUND_OPERATION);
  assert.equal(result.response.status, "not_found");
});

test("app manifest includes discover status scope and drops stale tools.read", () => {
  const manifest = JSON.parse(readFileSync(join(appDir, "appsscript.json"), "utf8"));
  const scopes = manifest.marketplace.permissions.saleslumenScopes;
  assert.ok(scopes.includes("emails.tools.execute"));
  assert.ok(scopes.includes("emails.operations.read"));
  assert.equal(scopes.includes("emails.tools.read"), false);
});
