# Saleslumen Emails

Saleslumen Emails operations for a Saleslumen Marketplace app. Each operation is one function and calls the matching Emails platform method.

## Connection

This app has no connection. It calls the Saleslumen Emails service.

Scopes:

- `emails.accounts.execute`
- `emails.accounts.read`
- `emails.accounts.write`
- `emails.attachments.read`
- `emails.connections.read`
- `emails.connections.write`
- `emails.drafts.execute`
- `emails.drafts.read`
- `emails.drafts.write`
- `emails.labels.read`
- `emails.labels.write`
- `emails.messages.execute`
- `emails.messages.read`
- `emails.messages.write`
- `emails.refresh.write`
- `emails.threads.execute`
- `emails.threads.read`
- `emails.threads.write`
- `emails.tools.execute`
- `emails.operations.read`

## Configuration

This app has no installation settings. Path, query, and body fields are operation arguments.

## Operations

| Operation | What it does |
| --- | --- |
| `listAccounts` | List email accounts. |
| `createAccount` | Create an email account. |
| `getAccount` | Get one email account. |
| `updateAccount` | Update an email account. |
| `deleteAccount` | Delete an email account. |
| `pauseAccount` | Pause one email account. The body is an empty object. |
| `resumeAccount` | Resume one email account. The body is an empty object. |
| `batchCreateAccounts` | Create email accounts in one batch. |
| `batchUpdateAccounts` | Update email accounts in one batch. |
| `createOauthConnection` | Create an OAuth connection. |
| `getOauthConnection` | Get an OAuth connection. |
| `refreshToken` | Refresh OAuth tokens. |
| `listMessages` | List messages. |
| `getMessage` | Get one message. |
| `sendMessage` | Send a message. |
| `generateQuotedContent` | Generate quoted content for a reply or forward. |
| `trashMessage` | Move a message to trash. |
| `untrashMessage` | Restore a message from trash. |
| `deleteMessage` | Permanently delete a message. |
| `modifyMessage` | Modify message labels or scheduled time. |
| `batchDeleteMessages` | Permanently delete messages. |
| `batchModifyMessages` | Modify labels on messages. |
| `getAttachment` | Get one message attachment. |
| `listThreads` | List threads. |
| `getThread` | Get one thread. |
| `deleteThread` | Permanently delete a thread. |
| `modifyThread` | Modify labels on a thread. |
| `trashThread` | Move a thread to trash. |
| `untrashThread` | Restore a thread from trash. |
| `listLabels` | List labels. |
| `getLabel` | Get one label. |
| `createLabel` | Create a user label. |
| `updateLabel` | Rename a user label. |
| `deleteLabel` | Delete a user label. |
| `listDrafts` | List drafts. |
| `getDraft` | Get one draft. |
| `createDraft` | Create a draft. |
| `updateDraft` | Replace a draft. |
| `sendDraft` | Send a draft. |
| `deleteDraft` | Permanently delete a draft. |
| `findEmails` | Start email discovery for a person at a domain. Body: `domain`, `name`, `request_id`. Returns the raw Emails Discover Operation. |
| `getDiscoverOperation` | Read discover status by `operation_id` (the UUID from `findEmails` `name`, `operations/{uuid}`). Returns the same Operation shape; read-only, does not create work. |
| `verifyEmails` | Verify email addresses. |
| `verifyImap` | Test an IMAP connection. |
| `verifySmtp` | Test an SMTP connection. |

The JSDoc on each function is the parameter and error contract.

### Discover long-running operations

`findEmails` and `getDiscoverOperation` are thin wrappers around `Emails.findEmails` and `Emails.getDiscoverOperation` (contract: Emails Discover `POST /v1/tools:discover` and `GET /v1/operations/{operation_id}`). Call `findEmails` with `domain`, `name`, and `request_id` in `input.body`. Reuse the same `request_id` with the same normalized `domain` and `name` when you retry a start to get the same operation. The platform returns the Operation unchanged: pending work has `done: false` and a `name` of `operations/{uuid}`; finished work has `done: true` with either `response` (status `success` or `not_found`) or `error`. This app does not poll or transform the payload. Call `getDiscoverOperation` with `operation_id` set to the UUID from `name` when you need updated status.
