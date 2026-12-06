/**
 * @description List all deals. GET /opportunities/search. https://docs.apollo.io/reference/list-all-deals
 * @param {Object} input Query parameters use Apollo's names: q_opportunity_name (string), account_ids[] (string[]), opportunity_owner_ids[] (string[]), opportunity_stage_ids[] (string[]), not_opportunity_stage_ids[] (string[]), opportunity_pipeline_ids[] (string[]), opportunity_is_closed (boolean), opportunity_amount_range[min] (number), opportunity_amount_range[max] (number), opportunity_close_date_range[min] (string), opportunity_close_date_range[max] (string), opportunity_created_at_date_range[min] (string), opportunity_created_at_date_range[max] (string), opportunity_updated_at[min] (string), opportunity_updated_at[max] (string), sort_by_field (string), sort_ascending (boolean), page (integer), per_page (integer).
 * @returns {Object} Apollo response body.
 * @throws {Error} APOLLO_INVALID_INPUT when input is not an object or a provided value has the wrong type.
 * @throws {Error} APOLLO_REQUEST_FAILED: <status> <message> when Apollo returns a non-2xx response.
 */
async function listDeals(input) {
  const req = requireObject(input);
  const query = pickFields(req, [
    ["q_opportunity_name", "string"],
    ["account_ids[]", "string[]"],
    ["opportunity_owner_ids[]", "string[]"],
    ["opportunity_stage_ids[]", "string[]"],
    ["not_opportunity_stage_ids[]", "string[]"],
    ["opportunity_pipeline_ids[]", "string[]"],
    ["opportunity_is_closed", "boolean"],
    ["opportunity_amount_range[min]", "number"],
    ["opportunity_amount_range[max]", "number"],
    ["opportunity_close_date_range[min]", "string"],
    ["opportunity_close_date_range[max]", "string"],
    ["opportunity_created_at_date_range[min]", "string"],
    ["opportunity_created_at_date_range[max]", "string"],
    ["opportunity_updated_at[min]", "string"],
    ["opportunity_updated_at[max]", "string"],
    ["sort_by_field", "string"],
    ["sort_ascending", "boolean"],
    ["page", "integer"],
    ["per_page", "integer"],
  ]);
  return apolloRequest(`/opportunities/search${buildQuery(query)}`, "GET");
}