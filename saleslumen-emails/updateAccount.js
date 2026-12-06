/**
 * @description Update an email account.
 * @param {Object} input
 * @param {string} input.account_id Account id.
 * @param {Object} input.body Mutable account fields.
 * @param {string} [input.body.display_name] Sender display name.
 * @param {string} [input.body.given_name] Given name.
 * @param {string} [input.body.family_name] Family name.
 * @param {string} [input.body.email_signature] Email signature.
 * @param {boolean} [input.body.has_logs] Account metadata.
 * @param {string} [input.body.locale] Locale.
 * @param {string} [input.body.time_zone] Time zone.
 * @param {string[]} [input.body.webhooks] Webhook configuration.
 * @param {number} [input.body.daily_email_limit] Daily send limit.
 * @param {number} [input.body.min_wait_time_minutes] Minimum minutes between sends.
 * @param {string} [input.body.reply_to_address] Reply-to address.
 * @param {boolean} [input.body.tracking_domain_enabled] Whether a tracking domain is enabled.
 * @param {string} [input.body.tracking_domain_name] Tracking domain name.
 * @param {Object} [input.body.oauth2_config] OAuth2 settings.
 * @param {Object} [input.body.imap_config] IMAP settings: server_host, server_port, is_secure or is_tls, and auth_details.
 * @param {Object} [input.body.smtp_config] SMTP settings: server_host, server_port, is_secure or is_tls, and auth_details.
 * @returns {Object} Updated account response.
 * @throws {Error} The Emails service returned status 400 or higher.
 */
async function updateAccount(input) {
  return Emails.updateAccount(input);
}