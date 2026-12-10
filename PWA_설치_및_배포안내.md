# 맛집찾아삼만리 v17 — PWA 설치 및 배포 안내

## 기존 버전에서 유지되는 항목
- `app.js`, `data.js`, `countries.js`, `config.js`, `firestore.rules`를 v16 그대로 유지합니다.
- Firebase 프로젝트와 사용자 데이터 구조는 변경하지 않습니다. 기존 데이터 이전이나 새 Firestore 규칙 적용이 필요하지 않습니다.
- Google Maps 및 Places API 기능은 온라인 연결과 기존 API 권한이 필요합니다.

## 추가 파일
- `manifest.webmanifest`: PWA 앱 이름, 시작 경로, 아이콘 설정
- `sw.js`: 설치 및 캐시 관리. 외부 Google Maps/Firebase 요청은 캐시하지 않음
- `pwa.js`: 서비스 워커 등록 및 Android/Chrome 설치 버튼 처리
- `icons/`: 192px, 512px, maskable, Apple 홈 화면 아이콘
- `offline.html`: 오프라인 안내 페이지 (데이터 오프라인 저장 기능 없음)

## 테스트/운영 배포
1. ZIP 압축을 해제합니다.
2. 기존 Netlify 테스트 사이트에 압축 해제된 파일 및 `icons` 폴더 전체를 업로드합니다. 새 프로젝트 생성 불필요.
3. HTTPS 사이트에서 열고 Chrome 개발자도구 > Application > Manifest / Service Workers를 확인합니다.
4. 정상 확인 후 GitHub 기존 `awoonggi-dev/matjip-sammanri` 저장소에 동일 파일을 업로드하여 기존 Vercel 프로젝트에 배포합니다.
5. Firebase 인증 도메인은 기존 도메인 그대로 사용할 수 있습니다.

## 스마트폰 설치
- Android Chrome: 사이트 접속 → 메뉴(⋮) → **앱 설치** 또는 **홈 화면에 추가**. 지원 시 상단에 `앱 설치` 버튼이 표시됩니다.
- iPhone Safari: 사이트 접속 → 공유 메뉴 → **홈 화면에 추가** → 추가.
- 설치하면 해당 웹사이트를 독립 실행 창으로 열 수 있습니다.

## 유의 사항
- iPhone Safari는 `beforeinstallprompt`를 지원하지 않으므로 사이트 내부 설치 버튼이 나타나지 않을 수 있습니다. Safari 공유 메뉴를 사용합니다.
- 실시간 Firebase/Google Maps 기능은 온라인 필수입니다. 앱 데이터는 기존 서버에 저장됩니다.
- HTTPS 접속이 필요하며, 로컬 HTML 파일만 열어서는 PWA가 설치되지 않습니다.
- 사진 표시 기능이 v16에서도 동작하지 않았던 경우 PWA로 전환해도 자동 해결되지는 않습니다.
