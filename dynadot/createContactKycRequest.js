/**
 * POST /restful/v2/contacts/{contact_id}/create_kyc_request
 * @see https://www.dynadot.com/domain/api-document#create_contact_kyc_request
 * @param {Object} input
 * @param {string|number} input.contact_id
 * @param {string} input.type
 * @returns {Promise<Object>}
 */
async function createContactKycRequest(input) {
  return dynadotRest({
    method: "POST",
    path: "/contacts/{contact_id}/create_kyc_request",
    fields: [
      { name: "contact_id", in: "path", required: true, type: "path" },
      { name: "type", in: "body", required: true, type: "string" },
    ]
  }, input);
}