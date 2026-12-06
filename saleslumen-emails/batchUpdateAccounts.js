/**
 * @description Update email accounts in one batch.
 * @param {Object} input
 * @param {Object} input.body Batch update request.
 * @param {Object[]} input.body.requests Update requests.
 * @param {string} input.body.requests[].account_id Account primary id (UUID).
 * @param {Object} input.body.requests[].account Mutable account fields.
 * @param {string} [input.body.requests[].account.display_name] Sender display name.
 * @param {string} [input.body.requests[].account.given_name] Given name.
 * @param {string} [input.body.requests[].account.family_name] Family name.
 * @param {string} [input.body.requests[].account.email_signature] Email signature.
 * @param {boolean} [input.body.requests[].account.has_logs] Account metadata.
 * @param {string} [input.body.requests[].account.locale] Locale.
 * @param {string} [input.body.requests[].account.time_zone] Time zone.
 * @param {string[]} [input.body.requests[].account.webhooks] Webhook configuration.
 * @param {number} [input.body.requests[].account.daily_email_limit] Daily send limit.
 * @param {number} [input.body.requests[].account.min_wait_time_minutes] Minimum minutes between sends.
 * @param {string} [input.body.requests[].account.reply_to_address] Reply-to address.
 * @param {boolean} [input.body.requests[].account.tracking_domain_enabled] Whether a tracking domain is enabled.
 * @param {string} [input.body.requests[].account.tracking_domain_name] Tracking domain name.
 * @param {Object} [input.body.requests[].account.oauth2_config] OAuth2 settings.
 * @param {Object} [input.body.requests[].account.imap_config] IMAP settings: server_host, server_port, is_secure or is_tls, and auth_details.
 * @param {Object} [input.body.requests[].account.smtp_config] SMTP settings: server_host, server_port, is_secure or is_tls, and auth_details.
 * @returns {Object} Batch update response.
 * @throws {Error} The Emails service returned status 400 or higher.
 */
async function batchUpdateAccounts(input) {
  return Emails.batchUpdateAccounts(input);
}