/**
 * @description Creates an immutable revision. POST /v1/{parent}/revisions.
 * @param {Object} input
 * @param {string} input.parent Workflow resource name.
 * @param {Object} input.body Revision to create.
 * @param {string} [input.revisionId] Optional caller id.
 * @returns {Object} Revision.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function createRevision(input) {
  return Workflows.createRevision(input);
}