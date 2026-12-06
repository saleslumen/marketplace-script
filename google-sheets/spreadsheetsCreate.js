const SPREADSHEET_FIELDS = new Set([
  "dataSources",
  "spreadsheetId",
  "properties",
  "spreadsheetUrl",
  "namedRanges",
  "dataSourceSchedules",
  "comments",
  "developerMetadata",
  "commentsViewMode",
  "sheets",
]);
const validateSpreadsheetBody = (source) => {
  Object.keys(source).forEach((key) => {
    if (!SPREADSHEET_FIELDS.has(key)) throw new Error(`SHEETS_INVALID_INPUT: ${key} is not a Spreadsheet field`);
  });
  if (source.spreadsheetId !== undefined) optionalString(source.spreadsheetId, "spreadsheetId");
  if (source.spreadsheetUrl !== undefined) optionalString(source.spreadsheetUrl, "spreadsheetUrl");
  if (source.properties !== undefined) requirePlainObject(source.properties, "properties");
  if (source.sheets !== undefined) optionalObjectList(source.sheets, "sheets");
  if (source.namedRanges !== undefined) optionalObjectList(source.namedRanges, "namedRanges");
  if (source.developerMetadata !== undefined) optionalObjectList(source.developerMetadata, "developerMetadata");
  if (source.dataSources !== undefined) optionalObjectList(source.dataSources, "dataSources");
  if (source.dataSourceSchedules !== undefined) optionalObjectList(source.dataSourceSchedules, "dataSourceSchedules");
  if (source.comments !== undefined) optionalObjectList(source.comments, "comments");
  if (source.commentsViewMode !== undefined) optionalEnum(source.commentsViewMode, "commentsViewMode", COMMENTS_VIEW_MODES);
  return source;
};
/**
 * @description Creates a spreadsheet, returning the newly created spreadsheet. POST /v4/spreadsheets
 * @param {Object} input Spreadsheet
 * @param {string} [input.spreadsheetId]
 * @param {Object} [input.properties]
 * @param {string} [input.spreadsheetUrl]
 * @param {Object[]} [input.sheets]
 * @param {Object[]} [input.namedRanges]
 * @param {Object[]} [input.dataSourceSchedules]
 * @param {Object[]} [input.comments]
 * @param {Object[]} [input.developerMetadata]
 * @param {Object[]} [input.dataSources]
 * @param {string} [input.commentsViewMode] COMMENTS_VIEW_MODE_UNSPECIFIED, COMMENTS_VIEW_MODE_DEFAULT_FOR_CURRENT_ACCESS, COMMENTS_VIEW_MODE_OMITTED, or COMMENTS_VIEW_MODE_INCLUDED
 * @returns {Object} Spreadsheet
 * @throws {SHEETS_INVALID_INPUT} a Spreadsheet field is invalid
 * @throws {AUTH_NOT_CONNECTED} Google Sheets is not connected
 * @throws {SHEETS_REQUEST_FAILED} Google Sheets rejected the request
 * @throws {SHEETS_INVALID_RESPONSE} Google Sheets returned an unreadable body
 */
async function spreadsheetsCreate(input) {
  const body = validateSpreadsheetBody(inputObject(input));
  return requestJson("/v4/spreadsheets", "POST", body);
}