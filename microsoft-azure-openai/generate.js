/**
 * @description Create an Azure OpenAI chat completion. POST /openai/deployments/{deployment}/chat/completions?api-version={apiVersion}.
 * @param {object} request Azure OpenAI chat completion request body
 * @param {string} [deployment] Deployment name. Defaults to the installation deployment.
 * @returns {Object} Azure chat completion response body
 * @throws {AZURE_INVALID_INPUT} request body is not an object
 * @throws {AZURE_NOT_CONFIGURED} Endpoint or deployment is missing
 * @throws {AUTH_NOT_CONNECTED} Azure is not connected
 * @throws {AZURE_REQUEST_FAILED} Azure rejected or could not complete the request
 */
async function generate(request, deployment) {
  if (!request || typeof request !== "object" || Array.isArray(request)) {
    throw new Error("AZURE_INVALID_INPUT: request must be an object");
  }
  const target = typeof deployment === "string" && deployment.trim() ? deployment.trim() : configuredDeployment();
  return requestJson(
    `/openai/deployments/${encodeURIComponent(target)}/chat/completions${queryString({ "api-version": configuredApiVersion() })}`,
    "POST",
    request
  );
}
