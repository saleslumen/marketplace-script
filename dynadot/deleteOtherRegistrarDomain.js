/**
 * DELETE /restful/v2/aftermarket/other_registrar/domains/{domain_name}
 * @see https://www.dynadot.com/domain/api-document#delete_other_registrar_domain
 * @param {Object} input
 * @param {string|number} input.domain_name
 * @returns {Promise<Object>}
 */
async function deleteOtherRegistrarDomain(input) {
  return dynadotRest({
    method: "DELETE",
    path: "/aftermarket/other_registrar/domains/{domain_name}",
    fields: [
      { name: "domain_name", in: "path", required: true, type: "path" },
    ]
  }, input);
}