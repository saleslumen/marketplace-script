/**
 * @description Get a campaign long-running operation.
 * @param {Object} input
 * @param {string} input.campaign_id Campaign id.
 * @param {string} input.operation_id Operation id.
 * @returns {Object} CampaignLongRunningOperation.
 * @throws {Error} The Campaigns service returned status 400 or higher.
 */
async function getCampaignOperation(input) {
  return Campaigns.getCampaignOperation(input);
}