/**
 * @description Complete a campaign from draft, or from paused with no in-flight work.
 * @param {Object} input
 * @param {string} input.campaign_id Campaign id.
 * @param {Object} input.body Request body.
 * @param {string} input.body.etag Current campaign etag.
 * @param {string} input.body.request_id Idempotency request id.
 * @returns {Object} Operation.
 * @throws {Error} The Campaigns service returned status 400 or higher.
 */
async function completeCampaign(input) {
  return Campaigns.completeCampaign(input);
}
