# K-Aero Market Desk — KAI 글로벌 수출기획 인텔리전스 허브

**100% 무료 공개 출처(OSINT)** 기반으로 전 세계 항공기 노후 기단, 국방예산, 글로벌·국내 방산 뉴스, 경쟁 기종 동향, 한국·대상국 VIP 외교 동향을 매일 자동 수집·분석·시각화하는 GitHub Pages 시스템입니다.

- **대상 기종:** `FA-50`, `KF-21`, `KUH (수리온)`, `LAH (미르온)`
- **비용:** 호스팅 `$0` (GitHub Pages) + 자동화 `$0` (GitHub Actions) + 수집 `$0` (공식 RSS · Google News RSS · World Bank Open API)
- **저작권·보안 준수:** Janes 등 유료 DB 및 사내 비공개 정보 미포함

---

## 5개 탭 구성
1. **01 글로벌 레이더 맵:** 7대륙 Choropleth 세계지도(4종 레이어 + 4기종 필터 + 7대륙 퀵 줌 + `🏛️ VIP` / `⚠️ 경쟁기종` 오버레이 핀 + 타임 슬라이더 + 우측 국가 인텔리전스 드로어)
2. **02 데일리 3트랙 브리핑:** `#YYYY-MM-DD` 아카이브 + **Track A(우리기종·직접수요) / Track B(경쟁기종·판도) / Track C(VIP·G2G 외교 — 방산/비방산 분리 및 노후기단 자동 교차 연계)**
3. **03 VIP · 에어쇼 트래커:** 외교 모멘텀 × 기단 노후화 4사분면 매트릭스 + 글로벌 방산 전시회/에어쇼 D-Day 캘린더 + VIP 누적 타임라인
4. **04 6대지표 시각화 Lab:** `노후기령 × 국방예산 × 보유수량` 버블 차트 + `2026~2035 교체 웨이브` + 7대륙 비교 + 경쟁기종 모멘텀 보드
5. **05 국가별 기단 도감:** 43개국 6대 지표(`국가·기종·수량·기령·국방예산·예상소요시기`) 검색·정렬·CSV 엑셀 다운로드 + 1페이지 국가 프로파일

---

## GitHub Pages 배포 방법 (3분 완료)

1. GitHub(`dorlenddl79-tech`)에서 새 Public 저장소 `kai-export-intel` 생성
2. 로컬 `kai-export-intel` 폴더를 푸시:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "feat: initial K-Aero Market Desk"
   git remote add origin https://github.com/dorlenddl79-tech/kai-export-intel.git
   git push -u origin main
   ```
3. GitHub 저장소 **Settings → Pages → Source: Deploy from a branch (`main` / `/root`)** 활성화
4. **(선택 — AI 심층 한국어 요약 활성화)** **Settings → Secrets and variables → Actions**에서 `GEMINI_API_KEY` 등록
   - 키를 등록하지 않거나 한도가 초과되어도 **내장 룰 엔진(OSINT Engine)**으로 자동 폴백되어 매일 중단 없이 정상 작동합니다.
   - 추가 알림을 원하면 `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` 또는 `SLACK_WEBHOOK_URL` 등록 (기존 `ai-briefing-hub`와 동일).

---

## 로컬 테스트 실행
```powershell
node scripts/run_daily.mjs --sync-budget --force
npx serve .
```
