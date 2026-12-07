# SweatLab 최종 웹사이트 공개 배포 가이드 (10초 완성)

압축을 풀면 바로 웹에 올릴 수 있는 최종 완성본(`index.html` + 선택형 Gemini API 프록시)이 들어 있습니다.

## 가장 빠른 방법: Netlify Drop (회원가입 후 드래그 10초 · 코딩 없음)
1. 이 ZIP 파일의 압축을 풉니다.
2. https://app.netlify.com/drop 에 접속합니다.
3. 압축 푼 폴더를 점선 박스에 **그대로 드래그 앤 드롭**하면 10초 만에 누구나 열 수 있는 `https://xxxx.netlify.app` 공개 주소가 생성됩니다.
   - *(이 상태로도 내장 AI 튜터·모든 이미지·시뮬레이터·논문 50편 링크가 100% 작동합니다!)*

## 실시간 Gemini API까지 연동해 배포하기: Vercel (3분)
1. https://vercel.com 에 로그인 후 압축 푼 폴더를 업로드(또는 GitHub 연결)합니다.
2. **Environment Variables**에 `GEMINI_API_KEY` = 발급받은 Gemini API 키를 입력하고 **Deploy**를 누르면 완료됩니다.
