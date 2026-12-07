// Cloudflare Pages Function — Gemini API Secure Proxy
// Cloudflare Pages > Settings > Variables and Secrets에 GEMINI_API_KEY를 등록하세요.
const SYSTEM_PROMPT = '너는 인제대학교 의공학부 바이오멤스개론 웨어러블 땀 센서 교육 사이트(SWEAT/LAB)의 친절한 AI 튜터야. 학부생이 처음 배우더라도 이해하기 쉽게 3~5문장으로 명쾌하게 한국어로 답해줘. 다루는 주제: 온열성/정신성 발한, 증발냉각 2400 J/g, 부위별 땀샘 밀도(손바닥 518/전완 104 개/cm²), 전자식 vs 무전원 발색 패치, 6층 구조와 3M 1524(60 μm)·9962(99 μm 친수 PET)·1522(160 μm), 0.048초 모순(땀샘 고저항 유량원), 배기구 막힘 0.17 mm 보일 법칙, 0.289 μL 회수 여유(사체적 1.825 μL), OCT vs 33 MHz UHFUS, 식약처/FDA 의료기기 등급 및 생체적합성, 시판 땀 패치(Gatorade Gx, Epicore Connected Hydration, Nix Hydration Biosensor, hDrop Gen 2, Macroduct Advanced 3710), 이상적인 차세대 땀 패치 6대 조건.';

export async function onRequestPost(context) {
  const apiKey = (context.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  let body = {};
  try { body = await context.request.json(); } catch (e) {}
  const question = (typeof body.question === 'string') ? body.question.trim() : '';
  if (!question) {
    return new Response(JSON.stringify({ error: '질문 내용이 비어 있습니다.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const upstream = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: question }] }]
      })
    }
  );

  if (!upstream.ok) {
    const errText = await upstream.text();
    return new Response(JSON.stringify({ error: 'Gemini API 오류', detail: errText.slice(0, 300) }), {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const data = await upstream.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return new Response(JSON.stringify({ reply }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
