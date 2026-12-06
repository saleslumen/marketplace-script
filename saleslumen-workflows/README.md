# Saleslumen Workflows

Saleslumen Workflows operations for a Saleslumen Marketplace app. Each operation is one function and calls the matching generated Workflows platform method (`platform_services.generated.js`).

## Connection

This app has no connection. It calls the Saleslumen Workflows v1 HTTP API through the Script Workflows enabled service.

Scopes (from `platform_services.generated.js` workflows permissions):

- `workflows.read`
- `workflows.write`

`createTrigger` admits user principals only and has no `permission` string in the catalog; the other trigger RPCs still require the scopes above where listed.

## Configuration

This app has no installation settings. Path, query, and body fields are operation arguments passed through to `Workflows.<method>(input)`.

## Operations

| Operation | HTTP | Summary |
| --- | --- | --- |
| `listTriggerEventTypes` | GET `/v1/triggerEventTypes` | List the closed trigger event catalog. |
| `listWorkflows` | GET `/v1/workflows` | List workflows. |
| `createWorkflow` | POST `/v1/workflows` | Create a workflow. |
| `getWorkflow` | GET `/v1/workflows/{workflow}` | Get a workflow. |
| `updateWorkflow` | PATCH `/v1/workflows/{workflow}` | Update workflow display name. |
| `deleteWorkflow` | DELETE `/v1/workflows/{workflow}` | Delete a workflow. |
| `deployWorkflow` | POST `/v1/workflows/{workflow}:deploy` | Deploy a revision as serving. |
| `undeployWorkflow` | POST `/v1/workflows/{workflow}:undeploy` | Clear the serving revision. |
| `createRevision` | POST `/v1/workflows/{workflow}/revisions` | Create an immutable revision. |
| `getRevision` | GET `/v1/workflows/{workflow}/revisions/{revision}` | Get a revision. |
| `listRevisions` | GET `/v1/workflows/{workflow}/revisions` | List revisions. |
| `createExecution` | POST `/v1/workflows/{workflow}/executions` | Create an execution. |
| `getExecution` | GET `/v1/workflows/{workflow}/executions/{execution}` | Get an execution. |
| `watchExecution` | GET `/v1/workflows/{workflow}/executions/{execution}:watch` | Watch until execution is terminal (SSE). |
| `listExecutions` | GET `/v1/workflows/{workflow}/executions` | List executions. |
| `cancelExecution` | POST `/v1/workflows/{workflow}/executions/{execution}:cancel` | Cancel an execution. |
| `signalExecution` | POST `/v1/workflows/{workflow}/executions/{execution}:signal` | Deliver a signal. |
| `getStepRun` | GET `/v1/.../stepRuns/{step_run}` | Get a step run. |
| `listStepRuns` | GET `/v1/.../executions/{execution}/stepRuns` | List step runs. |
| `createTrigger` | POST `/v1/workflows/{workflow}/triggers` | Create a trigger. |
| `getTrigger` | GET `/v1/workflows/{workflow}/triggers/{trigger}` | Get a trigger. |
| `listTriggers` | GET `/v1/workflows/{workflow}/triggers` | List triggers. |
| `updateTrigger` | PATCH `/v1/workflows/{workflow}/triggers/{trigger}` | Update a trigger. |
| `deleteTrigger` | DELETE `/v1/workflows/{workflow}/triggers/{trigger}` | Tombstone a trigger. |
| `rotateWebhookToken` | POST `/v1/.../triggers/{trigger}:rotateWebhookToken` | Rotate webhook token. |

The JSDoc on each function documents the exact platform parameter names (`name`, `parent`, `body`, `updateMask`, `pageSize`, `pageToken`, `query`, `filter`, and dotted path keys such as `workflow.name` and `trigger.name`) and the API response shapes from `workflows/api/workflows/v1/openapi.yaml`.