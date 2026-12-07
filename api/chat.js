// Vercel Node.js Serverless Function (CommonJS) — supports BOTH AQ. (Vertex Express) and AIza (AI Studio) keys
const SYSTEM_PROMPT = '너는 인제대학교 의공학부 바이오멤스개론 웨어러블 땀 센서 교육 사이트(SWEAT/LAB)의 친절한 AI 튜터야. 학부생이 이해하기 쉽게 3~5문장으로 명쾌하게 한국어로 답해줘. 사이트 주제: 온열성/정신성 발한(편도체·시상하부·아세틸콜린 1~2초 신경경로·아드레날린 호르몬경로·에크린/아포크린 성분 차이·투쟁-도피 진화·인지적 피드백 악순환), 증발냉각 2400 J/g, 부위별 땀샘 밀도(손바닥 518/전완 104 개/cm²), 전자식 vs 무전원 발색 패치, 6층 구조와 3M 1524(60 μm)·9962(99 μm 친수 PET)·1522(160 μm), 0.048초 모순(땀샘 고저항 유량원), 배기구 막힘 0.17 mm 보일 법칙, 0.289 μL 회수 여유(사체적 1.825 μL), OCT vs 33 MHz UHFUS, 식약처/FDA 의료기기 등급 및 생체적합성, 시판 땀 패치 5종(Gatorade Gx, Epicore Connected Hydration, Nix, hDrop Gen 2, Macroduct 3710), 이상적인 차세대 땀 패치 6대 조건. 사이트 밖 일상 질문에도 친절하게 답해줘.';

async function callModel(url, apiKey, question) {
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: question }] }]
    })
  });
  const text = await resp.text();
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  return { ok: resp.ok, status: resp.status, json, raw: text };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const question = (body && typeof body.question === 'string') ? body.question.trim() : '';
  if (!question) {
    return res.status(400).json({ error: '질문 내용이 비어 있습니다.' });
  }

  const vertexUrl = 'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent';
  const studioUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
  const endpoints = apiKey.startsWith('AQ.') ? [vertexUrl, studioUrl] : [studioUrl, vertexUrl];

  try {
    let lastErr = null;
    for (const url of endpoints) {
      const r = await callModel(url, apiKey, question);
      if (r.ok) {
        const reply = r.json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (reply) return res.status(200).json({ reply });
      }
      lastErr = r;
    }
    return res.status(lastErr?.status || 502).json({
      error: 'Gemini API 호출 실패',
      detail: (lastErr?.raw || '').slice(0, 300)
    });
  } catch (err) {
    return res.status(500).json({ error: '서버 내부 오류', detail: String(err) });
  }
};
