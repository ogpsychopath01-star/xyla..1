const https = require('https');

class AIProvider {
  constructor(apiKey, model = 'gpt-4o-mini', baseUrl = 'https://api.openai.com/v1') {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl;
  }
  async chat(messages, maxTokens = 1000) {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.model, messages, max_tokens: maxTokens }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message || 'AI API error');
    return data.choices?.[0]?.message?.content?.trim() || 'No response';
  }
}

function getAI(client) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('OPENAI_API_KEY not set in .env — AI commands are disabled.');
  const cfg = client?._aiCfg;
  return new AIProvider(key, cfg?.model || 'gpt-4o-mini');
}

function buildMessages(client, userId, systemPrompt, userMessage) {
  const history = (client.aiHistory?.get(userId) || []).slice(-10);
  return [{ role: 'system', content: systemPrompt }, ...history, { role: 'user', content: userMessage }];
}

module.exports = { getAI, buildMessages, AIProvider };
