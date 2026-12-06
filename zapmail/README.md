# Zapmail

Zapmail API. Each function is one documented API call. `http.js` is shared request code.

The function returns the Zapmail response body unchanged. An empty 2xx body returns no value. A non-JSON body is returned as text.

Input keys are the documented path, query, header, and body names. Requests use API version 3 at `https://api.zapmail.ai/api/v3`. The API key is sent as `x-auth-zapmail`. An optional `x-workspace-key` selects the workspace. Zapbox operations accept optional `workspaceIds` (comma-separated) and optional `serviceProvider` query values `GMAIL` or `OUTLOOK`. JSON body fields such as `serviceProvider` `GOOGLE` or `MICROSOFT` are passed in the request body when the upstream endpoint expects them (for example `moveDomains`). Fields other than path, query, and `x-workspace-key` are sent in the JSON body when the operation has a body.

## Connection

The connection kind is `API_KEY`. The connection key is `zapmail`. The display label is `Zapmail`. Authorization mode is `USER`, and the connection is required.

Paste the Zapmail API key from Dashboard, Settings, Integrations, API. The app sends it as the `x-auth-zapmail` header. The app calls `https://api.zapmail.ai/api`.

## Configuration

This app has no installation settings.

## Operations

Required inputs have no suffix. Optional inputs end with `?`.

### users

| Function | Method + path | Inputs |
| --- | --- | --- |
| `getUser` | GET /v3/users | x-workspace-key?, serviceProvider? |

### quick setup

| Function | Method + path | Inputs |
| --- | --- | --- |
| `quickSetup` | POST /v3/quick-setup | x-workspace-key?, serviceProvider?, domains, mailboxes, exportApp?, enableDnsShield |

### workspaces

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listWorkspaces` | GET /v3/workspaces | page, limit, contains?, x-workspace-key?, serviceProvider? |
| `createWorkspace` | POST /v3/workspaces | x-workspace-key?, serviceProvider?, name, billingDetails? |
| `updateWorkspace` | PUT /v3/workspaces | x-workspace-key?, serviceProvider?, id, name |
| `listWorkspaceMembers` | GET /v3/workspaces/members | limit, page, x-workspace-key |
| `updateWorkspaceMember` | PUT /v3/workspaces/members | memberId, x-workspace-key?, role |
| `revokeWorkspaceMember` | DELETE /v3/workspaces/members | memberId, x-workspace-key? |
| `createWorkspaceInvitation` | POST /v3/workspaces/invitations | x-workspace-key?, email, role, workspaceId |
| `listWorkspaceInvitations` | GET /v3/workspaces/invitations | limit, page, status, x-workspace-key? |
| `revokeWorkspaceInvitation` | DELETE /v3/workspaces/invitations | invitationId, x-workspace-key? |
| `updateDomainRenewalSettings` | POST /v3/workspaces/update-domain-renewal-settings | x-workspace-key, domainRenewalSettings |

### billing

| Function | Method + path | Inputs |
| --- | --- | --- |
| `createBillingDetails` | POST /v3/billing | x-workspace-key?, serviceProvider?, firstName, lastName, company, addressLineOne, addressLineTwo, addressLineThree, city, state, country, postalCode, phoneCc, phone, workspaceId |
| `updateBillingDetails` | PUT /v3/billing | x-workspace-key?, serviceProvider?, firstName, lastName, company, addressLineOne, addressLineTwo, addressLineThree, city, state, country, postalCode, phoneCc, phone, workspaceId |

### mailbox

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listMailboxes` | POST /v3/mailboxes/list | page?, limit?, contains?, x-workspace-key? |
| `getMailbox` | GET /v3/mailboxes | id, x-workspace-key? |
| `provisionMailboxes` | POST /v3/mailboxes/provision | x-workspace-key?, domains |
| `assignMailboxes` | POST /v3/mailboxes | x-workspace-key?, body |
| `updateMailbox` | PUT /v3/mailboxes | x-workspace-key?, serviceProvider?, mailboxData |
| `scheduleMailboxRemoval` | PUT /v3/mailboxes/scheduled-removal | x-workspace-key?, serviceProvider?, remove, status?, contains?, domainIds |
| `getMailboxAuthenticatorCode` | GET /v3/mailboxes/authenticator-code | mailboxId?, domainId?, x-workspace-key?, serviceProvider? |
| `createCustomOAuth` | POST /v3/mailboxes/custom-oauth | x-workspace-key?, serviceProvider?, google?, microsoft? |
| `scheduleMailboxCreation` | POST /v3/mailboxes/schedule (deprecated) | x-workspace-key?, body |
| `retryFailedMailboxes` | PUT /v3/mailboxes/retry-failed | x-workspace-key?, domainIds |

### payments & wallet

| Function | Method + path | Inputs |
| --- | --- | --- |
| `addWalletBalance` | POST /v3/wallet/balance | x-workspace-key?, serviceProvider?, amount |
| `getWalletBalance` | GET /v3/wallet/balance | x-workspace-key?, serviceProvider? |
| `enableWalletAutoRecharge` | POST /v3/wallet/enable-auto-recharge | x-workspace-key?, serviceProvider?, enable, threshold, minimumRechargeAmount |
| `purchaseAddonMailboxes` | POST /v3/wallet/buy-addon-mailboxes | quantity, x-workspace-key?, serviceProvider? |
| `getSubscriptionInvoices` | POST /v3/wallet/invoices | subscriptionId |

### export

| Function | Method + path | Inputs |
| --- | --- | --- |
| `exportMailboxes` | POST /v3/exports/mailboxes | x-workspace-key?, serviceProvider?, apps, ids, excludeIds, tagIds, status, contains, thirdPartyAccountId? |
| `createThirdPartyAccount` | POST /v3/exports/accounts/third-party | x-workspace-key?, serviceProvider?, email, password, app |
| `updateThirdPartyAccount` | PUT /v3/exports/accounts/third-party | x-workspace-key?, serviceProvider?, email, password, app, accountId? |
| `getExportStatus` | GET /v3/exports/status | exportId, x-workspace-key |
| `listExportWorkspaces` | GET /v3/exports/fetch-workspaces | app, accountId? |
| `listThirdPartyAccounts` | GET /v3/exports/accounts/third-party | app, x-workspace-key?, serviceProvider? |

### subscriptions

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listSubscriptions` | POST /v3/subscriptions | status?, contains?, x-workspace-key? |
| `cancelSubscription` | POST /v3/subscriptions/cancel | x-workspace-key?, serviceProvider?, subscriptionId, revertCancellation |
| `upgradeSubscription` | POST /v3/subscriptions/upgrade | x-workspace-key?, serviceProvider?, lookupKey, subscriptionId |
| `purchaseSubscription` | POST /v3/subscriptions/purchase | planName, billingCycle?, x-workspace-key?, serviceProvider |
| `listSubscriptionMailboxes` | POST /v3/subscriptions/mailboxes | serviceProvider?, subscriptionId |

### domains

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listDomains` | POST /v3/domains | contains?, page?, limit?, x-workspace-key? |
| `listAssignableDomains` | GET /v3/domains/assignable | contains?, page?, limit?, x-workspace-key?, serviceProvider? |
| `addDmarcRecord` | POST /v3/domains/dmarc | x-workspace-key?, serviceProvider?, domainIds, email, contains, status, tagIds |
| `addDomainForwarding` | POST /v3/domains/forwarding | x-workspace-key?, serviceProvider?, domainIds, forwardTo, contains, tagIds |
| `getNameServers` | POST /v3/domains/name-servers (deprecated) | domainName?, maskForwarding? |
| `verifyNameServers` | POST /v3/domains/name-servers/verify (deprecated) | domainName? |
| `enableEmailForwarding` | POST /v3/domains/email-forwarding | x-workspace-key?, serviceProvider?, domainIds, email, contains, status, tagIds |
| `removeEmailForwarding` | DELETE /v3/domains/email-forwarding | x-workspace-key?, serviceProvider?, domainIds, contains, status, tagIds |
| `enableCatchAllEmails` | POST /v3/domains/catch-all | x-workspace-key?, serviceProvider?, domainIds, email, contains, tagIds, status |
| `removeCatchAllEmails` | DELETE /v3/domains/catch-all | x-workspace-key?, serviceProvider?, domainIds, contains, tagIds, status |
| `checkDns` | POST /v3/domains/dns/check (deprecated) | domainIds? |
| `removeUnusedDomains` | DELETE /v3/domains | x-workspace-key?, serviceProvider?, ids |
| `listAvailableDomains` | POST /v3/domains/available | x-workspace-key?, serviceProvider?, domainName, tlds?, years? |
| `getDomainPurchaseLink` | POST /v3/domains/buy | x-workspace-key?, serviceProvider?, domains, useWallet, enableDnsShield |
| `listDomainConnectionRequests` | GET /v3/domains/connection-requests | page?, limit?, status?, contains?, cloudflareCredentialsId?, x-workspace-key, serviceProvider? |
| `removeDomainConnectionRequests` | DELETE /v3/domains/connection-requests | x-workspace-key?, serviceProvider?, domainNames, cloudflareCredentialsId?, status?, contains? |
| `connectDomains` | POST /v3/domains/connect-domain | x-workspace-key?, serviceProvider?, domainNames |
| `addGoogleClientId` | POST /v3/domains/add-client-id | x-workspace-key?, serviceProvider?, domainIds, clientId, app |
| `checkDomainAvailability` | POST /v3/domains/available-bulk | x-workspace-key?, serviceProvider?, domainNames |
| `getDomainHealthScore` | GET /v3/domains/health-score | domainId?, x-workspace-key? |
| `listDomainsWithFilters` | POST /v3/domains | status?, contains?, tagIds?, sortBy? |
| `findAiDomains` | POST /v3/domains/ai-finder | serviceProvider, keywords, tlds, desiredCount |
| `moveDomains` | POST /v3/domains/move-workspace | x-workspace-key, serviceProvider, domainIds, workspaceId |
| `assignDomainTags` | POST /v3/domains/assign-tag | x-workspace-key?, serviceProvider?, tagIds, domainIds |
| `listDomainTags` | GET /v3/domains/tags | x-workspace-key? |
| `createDomainTags` | POST /v3/domains/tags | array of { name, tagColor }, x-workspace-key? |
| `removeDomainForwarding` | POST /v3/domains/remove-forwarding | x-workspace-key?, domainId |
| `listRenewableDomains` | POST /v3/domains/renewal-soon | page?, limit?, x-workspace-key?, serviceProvider?, contains?, tagIds? |
| `getRenewalPrice` | POST /v3/domains/get-renewal-price | x-workspace-key?, serviceProvider?, domainIds, contains?, tagIds? |
| `renewDomains` | POST /v3/domains/renew | x-workspace-key?, serviceProvider?, domainIds?, contains?, tagIds? |
| `deleteDomainTag` | POST /v3/domains/tags/delete | x-workspace-key?, serviceProvider?, tagId |
| `removeDomainTags` | POST /v3/domains/tags/remove | x-workspace-key?, serviceProvider?, tagIds, domainIds, contains, status |
| `updateAutoRenew` | POST /v3/domains/update-auto-renew | x-workspace-key?, serviceProvider?, domainIds, autoRenew, contains?, tagIds? |

### dns

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listDnsRecords` | GET /v3/dns/ | id, x-workspace-key?, serviceProvider? |
| `addDnsRecords` | POST /v3/dns | x-workspace-key?, serviceProvider?, assignedDomainId, records |
| `updateDnsRecords` | PUT /v3/dns | x-workspace-key?, serviceProvider?, assignedDomainId?, host?, value?, recordType?, dnsRecordId?, zoneId? |
| `deleteDnsRecords` | DELETE /v3/dns | id, assignedDomainId, x-workspace-key?, serviceProvider? |

### High Reputation Domains

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listAgedDomains` | GET /v3/aged-domains/available-domains | page?, limit?, x-workspace-key?, serviceProvider? |
| `purchaseAgedDomains` | POST /v3/aged-domains/purchase | x-workspace-key?, serviceProvider, domains |

### prewarmed domains

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listPrewarmedDomains` | GET /v3/prewarmed-domains/get-domains | page, limit, contains?, x-workspace-key?, serviceProvider? |
| `purchasePrewarmedSubscription` | POST /v3/prewarmed-domains/purchase | planType, x-workspace-key?, serviceProvider |
| `assignPrewarmedMailboxes` | POST /v3/prewarmed-domains/assign | x-workspace-key?, domainIds |
| `getPrewarmedDomainCount` | GET /v3/prewarmed-domains/count | none |
| `listPrewarmedSubscriptions` | GET /v3/prewarmed-domains/subscriptions | status?, page?, limit? |

### placement test

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listPlacementTestSubscriptions` | GET /v3/placement-tests/subscriptions | x-workspace-key? |
| `getPlacementTestReport` | GET /v3/placement-tests/overall-report | x-workspace-key?, serviceProvider? |
| `listPlacementTestOrders` | GET /v3/placement-tests/orders | page?, limit?, x-workspace-key?, serviceProvider? |
| `getPlacementTestOrderReport` | GET /v3/placement-tests/report | cartOrderId?, x-workspace-key?, serviceProvider? |
| `listPlacementTestMailboxes` | POST /v3/placement-tests/eligible-mailboxes | page, limit, status?, x-workspace-key?, serviceProvider |
| `getPlacementTestCredits` | GET /v3/placement-tests/available-slots | x-workspace-key?, serviceProvider? |
| `purchasePlacementTest` | POST /v3/placement-tests/purchase | x-workspace-key?, serviceProvider?, placementType, testName, mailboxIds, seedAccounts |
| `purchasePlacementTestPlan` | POST /v3/placement-tests/purchase-plan | x-workspace-key?, serviceProvider, planName |
| `cancelPlacementTestSubscription` | POST /v3/placement-tests/cancel-subscription | x-workspace-key?, serviceProvider?, subscriptionId, revertCancellation |

### dns shield

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listDnsShieldDomains` | GET /v3/dns-shield/eligible-domains | page, limit, tagIds?, contains?, status?, mailboxIds?, x-workspace-key?, serviceProvider? |
| `getDnsShieldSlots` | GET /v3/dns-shield/available-slots | x-workspace-key?, serviceProvider? |
| `listDnsShieldSubscriptions` | GET /v3/dns-shield/subscriptions | x-workspace-key?, serviceProvider? |
| `listDnsShieldAllocatedDomains` | GET /v3/dns-shield/allocated-domains | subscriptionId, x-workspace-key?, serviceProvider? |
| `allocateDnsShieldDomains` | POST /v3/dns-shield/allocate-domains | x-workspace-key?, serviceProvider?, domainIds |
| `purchaseDnsShield` | POST /v3/dns-shield/purchase | x-workspace-key?, serviceProvider, planType?, planName?, quantity?, domainNames?, domainIds? |
| `upgradeDnsShieldPlan` | POST /v3/dns-shield/upgrade-plan | x-workspace-key?, serviceProvider?, subscriptionId, newPlanName |
| `cancelDnsShieldSubscription` | POST /v3/dns-shield/cancel-subscription | x-workspace-key?, serviceProvider?, subscriptionId |

### Zapsites

| Function | Method + path | Inputs |
| --- | --- | --- |
| `scanZapSite` | POST /v3/zap-sites/scan | url, x-workspace-key? |
| `createZapSite` | POST /v3/zap-sites | x-workspace-key?, destination_url, name?, campaign_context?, audience?, cta_label?, theme? |
| `getZapSite` | GET /v3/zap-sites/{id} | id, x-workspace-key? |
| `updateZapSite` | PATCH /v3/zap-sites/{id} | id, x-workspace-key?, name, notify_email, form_fields |
| `regenerateZapSite` | POST /v3/zap-sites/{id}/regenerate | id, x-workspace-key?, notes |
| `deployZapSite` | POST /v3/zap-sites/{id}/deploy | id, x-workspace-key?, domainIds, indexing, tracking, form_enabled |

### global

| Function | Method + path | Inputs |
| --- | --- | --- |
| `searchMailboxesAndDomains` | GET /v3/global/mailbox-domain-search | contains?, page, limit |

### zapbox

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listConnectedAccounts` | GET /v3/onebox/connected-accounts | page?, limit?, contains?, tags?, workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`) |
| `listEmails` | GET /v3/onebox/top-emails | account?, folder?, cursor?, limit?, includeWarmUp?, workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`) |
| `listThreadEmails` | GET /v3/onebox/thread-emails | threadId, workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`) |
| `searchEmails` | GET /v3/onebox/search-emails | workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`) |
| `sendEmail` | POST /v3/onebox/send-email | workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`), account, to, subject, body, cc?, bcc?, messageId?, threadId? |
| `downloadAttachment` | POST /v3/onebox/download-attachment | workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`), attachmentId, provider, messageId, account, filename |
| `createLabel` | POST /v3/onebox/create-new-label | workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`), account, labelName, color |
| `deleteLabel` | POST /v3/onebox/delete-label | workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`), account, labelName |
| `renameLabel` | POST /v3/onebox/rename-label | workspaceIds?, serviceProvider? (`GMAIL`/`OUTLOOK`), account, oldLabelName, newLabelName, color |

### Webhooks

| Function | Method + path | Inputs |
| --- | --- | --- |
| `listWebhookEventTypes` | GET /v3/webhooks/events | none |
| `listWebhookEndpoints` | GET /v3/webhooks/endpoints | none |
| `createWebhookEndpoint` | POST /v3/webhooks/endpoints | url, enabled_events |
| `updateWebhookEndpoint` | PATCH /v3/webhooks/endpoints/{id} | id, url, enabled_events, status |

The JSDoc on each function is the parameter and error contract.
