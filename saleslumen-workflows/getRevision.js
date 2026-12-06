/**
 * @description Gets a revision. GET /v1/{name} where name is workflows/{workflow}/revisions/{revision}.
 * @param {Object} input
 * @param {string} input.name Revision resource name.
 * @returns {Object} Revision.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function getRevision(input) {
  return Workflows.getRevision(input);
}