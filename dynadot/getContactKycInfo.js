/**
 * GET /restful/v2/contacts/{contact_id}/get_kyc_info
 * @see https://www.dynadot.com/domain/api-document#get_contact_kyc_info
 * @param {Object} input
 * @param {string|number} input.contact_id
 * @returns {Promise<Object>}
 */
async function getContactKycInfo(input) {
  return dynadotRest({
    method: "GET",
    path: "/contacts/{contact_id}/get_kyc_info",
    fields: [
      { name: "contact_id", in: "path", required: true, type: "path" },
    ]
  }, input);
}