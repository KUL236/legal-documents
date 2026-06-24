const Anthropic = require('@anthropic-ai/sdk');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

function getConfiguredProvider() {
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.GROQ_API_KEY) return 'groq';
  return null;
}

async function generateWithAnthropic({ system, messages, maxTokens, temperature }) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-opus-4-5',
    max_tokens: maxTokens,
    temperature,
    system,
    messages
  });

  return response.content
    .filter(item => item.type === 'text')
    .map(item => item.text)
    .join('\n');
}

async function generateWithGroq({ system, messages, maxTokens, temperature, preferJson }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: system }, ...messages],
        max_tokens: maxTokens,
        temperature,
        stream: false,
        ...(preferJson ? { response_format: { type: 'json_object' } } : {})
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Groq API error ${response.status}: ${details.slice(0, 300)}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  } finally {
    clearTimeout(timeout);
  }
}

async function generateText({
  system,
  messages,
  maxTokens = 1500,
  temperature = 0.3,
  preferJson = false
}) {
  const provider = getConfiguredProvider();
  if (!provider) {
    throw new Error('No AI provider configured. Add GROQ_API_KEY or ANTHROPIC_API_KEY to backend/.env');
  }

  if (provider === 'anthropic') {
    return generateWithAnthropic({ system, messages, maxTokens, temperature });
  }

  return generateWithGroq({
    system: preferJson
      ? `${system}\nReturn one valid JSON object only, with no markdown fences or commentary.`
      : system,
    messages,
    maxTokens,
    temperature,
    preferJson
  });
}

module.exports = { generateText, getConfiguredProvider };
