/**
 * @description Build Campaigns Main sequence steps from one OpenRouter chatCompletions response.
 * @param {{ completion: object, sequence_structure: Array<{ delay_seconds: number, enabled?: boolean }> }} input
 * @returns {{ steps: object[] }}
 */
function buildMainSequenceSteps(input) {
  const MAX_BODY_CHARS = 4000;
  const MAX_SUBJECT_CHARS = 300;
  const completion = input && input.completion;
  const structure = input && input.sequence_structure;
  const expectedCount = Array.isArray(structure) ? structure.length : 0;
  rejectIf(expectedCount === 0, "sequence_structure must include at least one step.");
  const choices = completion && completion.choices;
  rejectIf(!Array.isArray(choices) || choices.length === 0, "Model response is missing choices.");
  const first = choices[0];
  rejectIf(!first || first.finish_reason !== "stop", "Model completion did not finish with stop.");
  const message = first && first.message;
  rejectIf(message && message.refusal, "Model refused to draft sequence copy.");
  const rawContent = message && message.content;
  const content = typeof rawContent === "string" ? rawContent.trim() : "";
  rejectIf(!content, "Model response content is empty.");
  rejectIf(content.length > MAX_BODY_CHARS * expectedCount + 4096, "Model response content is too large.");
  let draft;
  try {
    draft = JSON.parse(content);
  } catch (_e) {
    reject("Model content is not valid JSON.");
  }
  rejectIf(!draft || typeof draft !== "object" || Array.isArray(draft), "Draft must be a JSON object with a steps array.");
  const draftKeys = Object.keys(draft);
  rejectIf(draftKeys.length !== 1 || draftKeys[0] !== "steps", "Draft includes unsupported fields.");
  const draftSteps = draft.steps;
  rejectIf(!Array.isArray(draftSteps), "Draft must include a steps array.");
  rejectIf(draftSteps.length !== expectedCount, "Draft step count does not match sequence_structure.");
  const steps = [];
  for (let index = 0; index < draftSteps.length; index++) {
    const row = draftSteps[index];
    rejectIf(!row || typeof row !== "object" || Array.isArray(row), "Each draft step must be an object with subject and body.");
    const rowKeys = Object.keys(row);
    rejectIf(rowKeys.length !== 2 || rowKeys.indexOf("subject") < 0 || rowKeys.indexOf("body") < 0, "Each draft step must include only subject and body.");
    const body = row.body;
    rejectIf(typeof body !== "string" || body.trim() === "", "Each draft step must include a non-empty body string.");
    rejectIf(body.length > MAX_BODY_CHARS, "A draft body exceeds the allowed size.");
    const bodyDocument = composeBodyDocument(body);
    rejectIf(!bodyDocument, "Body placeholders must be exactly {{given_name}} and/or {{family_name}} per token.");
    let subject = "";
    if (index === 0) {
      rejectIf(typeof row.subject !== "string" || row.subject.trim() === "", "Step 1 must include a non-empty subject string.");
      subject = row.subject.trim();
      rejectIf(subject.length > MAX_SUBJECT_CHARS || /[\r\n]/.test(subject) || hasTemplateSyntax(subject), "Step 1 subject must be short, single-line plain text without placeholders.");
    } else {
      rejectIf(row.subject !== null, "Only step 1 may include a subject; later steps must set subject to null.");
    }
    const enabled = structure[index].enabled !== false;
    const delaySeconds = structure[index].delay_seconds;
    steps.push({
      delay_seconds: delaySeconds,
      action: {
        type: "SEND_EMAIL",
        email: {
          thread_mode: index === 0 ? "START_NEW" : "CONTINUE",
          variants:
            index === 0
              ? [{ enabled: enabled, subject: subject, body_document: bodyDocument }]
              : [{ enabled: enabled, body_document: bodyDocument }],
        },
      },
    });
  }
  return { steps: steps };
}

function rejectIf(condition, message) {
  if (condition) {
    reject(message);
  }
}

function reject(message) {
  throw new Error(String(message));
}

function hasTemplateSyntax(text) {
  return /\{\{|\}\}|\{[^}]*\|[^}]*\}/.test(text);
}

function composeBodyDocument(body) {
  const paragraphs = [];
  for (const line of body.split(/\r\n?|\n/)) {
    const content = [];
    const parts = line.split(/(\{\{(?:given_name|family_name)\}\})/);
    for (let index = 0; index < parts.length; index++) {
      const part = parts[index];
      if (index % 2 === 1) {
        content.push({ type: "campaignVariable", attrs: { name: part.slice(2, -2) } });
      } else if (part !== "") {
        if (hasTemplateSyntax(part) || (index + 1 < parts.length && part.endsWith("{"))) return null;
        content.push({ type: "text", text: part });
      }
    }
    paragraphs.push({ type: "paragraph", content: content });
  }
  return { schema_version: 1, doc: { type: "doc", content: paragraphs } };
}