/**
 * @description Cancel a campaign long-running operation.
 * @param {Object} input
 * @param {string} input.campaign_id Campaign id.
 * @param {string} input.operation_id Operation id.
 * @returns {Object} Empty result.
 * @throws {Error} The Campaigns service returned status 400 or higher.
 */
async function cancelCampaignOperation(input) {
  return Campaigns.cancelCampaignOperation(input);
}