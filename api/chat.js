const SYSTEM_PROMPT =
  '너는 인제대학교 의공학부 바이오멤스개론 웨어러블 땀 센서 교육 사이트(SWEAT/LAB)의 친절한 AI 튜터야. 학부생이 이해하기 쉽게 3~5문장으로 명쾌하게 한국어로 답해줘.';

async function tryCall(url, apiKey, question) {
  const fullPrompt = `${SYSTEM_PROMPT}\n\n사용자 질문: ${question}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }]
    })
  });
  const text = await resp.text();
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  return { ok: resp.ok, status: resp.status, json, raw: text, url };
}

module.exports = async function handler(req, res) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY가 비어 있습니다.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const question = req.method === 'GET'
    ? (req.query?.q || '').trim()
    : ((body && typeof body.question === 'string') ? body.question.trim() : '');

  if (!question) {
    return res.status(400).json({ error: '질문이 비어 있습니다. (?q=안녕 으로 테스트 가능)' });
  }

  const urls = apiKey.startsWith('AQ.')
    ? [
        'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent',
        'https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash:generateContent',
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
      ]
    : [
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent'
      ];

  const errors = [];
  for (const url of urls) {
    const r = await tryCall(url, apiKey, question);
    if (r.ok) {
      const reply = r.json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (reply) return res.status(200).json({ reply });
    }
    errors.push({ status: r.status, url, detail: (r.raw || '').slice(0, 200) });
  }
  return res.status(502).json({ error: 'Gemini 호출 실패', keyPrefix: apiKey.slice(0, 5), errors });
};
