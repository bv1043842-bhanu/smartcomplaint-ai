import { config } from '../config.js';
import { CATEGORIES, PRIORITIES } from '../models/Complaint.js';

const systemPrompt = `You classify customer complaints. Return ONLY valid JSON with exactly these keys: category, priority, summary.\n\nAllowed category values: ${CATEGORIES.join(', ')}.\nAllowed priority values: ${PRIORITIES.join(', ')}.\nPriority guide: Low = minor inconvenience; Medium = standard issue; High = significant service/product failure or financial impact; Urgent = security issue, safety concern, account access loss, or immediate serious harm.\nSummary: one clear sentence of 20 to 300 characters. Do not include a markdown code block or any extra keys.`;

function parseAndValidate(responseText) {
  let raw;
  try {
    raw = JSON.parse(responseText);
  } catch {
    throw new Error('Ollama returned invalid JSON.');
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Ollama returned an invalid classification object.');
  }

  const category = CATEGORIES.find((item) => item.toLowerCase() === String(raw.category || '').trim().toLowerCase());
  const priority = PRIORITIES.find((item) => item.toLowerCase() === String(raw.priority || '').trim().toLowerCase());
  const summary = typeof raw.summary === 'string' ? raw.summary.trim().replace(/\s+/g, ' ') : '';

  if (!category || !priority || summary.length < 20 || summary.length > 600) {
    throw new Error('Ollama returned a classification outside the required schema.');
  }

  return { category, priority, summary };
}

export async function analyzeComplaint(complaint) {
  let response;
  try {
    response = await fetch(`${config.ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.ollamaModel,
        system: systemPrompt,
        prompt: `Customer complaint:\n${complaint}`,
        format: 'json',
        stream: false,
        options: { temperature: 0.2 }
      }),
      signal: AbortSignal.timeout(60000)
    });
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('Ollama did not respond within 60 seconds.');
    throw new Error(`Could not reach Ollama at ${config.ollamaUrl}.`);
  }

  if (!response.ok) {
    throw new Error(`Ollama request failed (${response.status}). Confirm the ${config.ollamaModel} model is installed.`);
  }

  const payload = await response.json();
  return parseAndValidate(payload.response);
}

