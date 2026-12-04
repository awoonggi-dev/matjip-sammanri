# 맛집찾아삼만리 v6 — Netlify 테스트 안내

이 파일은 **검토용**입니다. Vercel 운영 사이트는 변경하지 않습니다.

## v6 반영 사항
- 모바일은 지도가 첫 화면이며, 식당 41곳과 숙소 2곳을 기본 표시합니다(필터 적용 전 기준). 기존 오키나와 광역권을 유지합니다.
- 국가·도시를 기준으로 장소를 관리합니다. 도시 추가 시 Google Places (New) 검색 결과를 선택하고, 새 장소는 선택 도시의 Firebase 데이터에 저장합니다.
- 관리자는 등록 도시를 삭제할 수 있습니다(기본 오키나와 광역권 제외). 도시 삭제 시 그 도시에 속한 서버 저장 장소도 삭제됩니다. 확인 창에서 도시명을 입력해야 합니다.
- 식당/숙소는 관리자 수정 화면에서 삭제할 수 있습니다. 기존 기본 데이터는 Firestore 삭제 표시(tombstone)로 숨깁니다.
- 등록 팝업은 **오른쪽 위 X 버튼**으로 닫습니다. 배경 클릭이나 ESC키로 닫지 않도록 변경했습니다.
- 장소 등록 예시는 한국의 도시·지역·주소·대표 메뉴·원화 가격 기준으로 변경했습니다.
- 음식 종류 등록 기능을 추가했습니다. 관리자가 추가한 분류는 Firestore `categories` 하위 컬렉션으로 실시간 공유됩니다.

## Netlify 테스트 사이트에 설치하기
1. Google Cloud 프로젝트에서 Maps JavaScript API, Geocoding API, Places API (New)가 활성화되었는지 확인합니다. Google Maps API 키에 **현재 Netlify 테스트 도메인**과 필요한 API 서비스가 허용되어 있어야 합니다.
2. 기존 Firebase 프로젝트에서 Firestore Database, Authentication의 Google 로그인이 활성화되어 있는지 확인합니다. Netlify 테스트 도메인은 Firebase Authentication → Settings → Authorized domains에 등록합니다.
3. 동봉된 **맛집찾아삼만리_설정_및_ZIP_생성.html**을 PC Chrome에서 열어 Google Maps API 키, Firebase 웹앱의 `firebaseConfig`, 관리자 Google 계정 이메일을 입력합니다. **서비스 계정 비밀키를 입력하지 마세요.**
4. **서버 연결 테스트 ZIP 만들기**를 누르면 `world_food_map_city_v6_test_configured.zip`을 다운로드합니다. ZIP 내부의 `firestore.rules`를 텍스트 편집기로 열어 Firebase Console → Firestore Database → Rules에 붙여넣고 **Publish**합니다. 기존에 같은 Firebase 프로젝트를 다른 서비스와 공유한다면 기존 규칙을 보존해야 합니다. v6의 `trips`, `places`, `categories` 경로 규칙이 모두 필요합니다.
5. 생성한 ZIP을 압축 해제합니다. `index.html`, `app.js`, `data.js`, `countries.js`, `config.js` 다섯 파일만 같은 폴더 최상위에 준비합니다. 이 폴더를 Netlify **기존 테스트 사이트 → Deploys**의 업로드 영역에 올립니다. Netlify Drop 새 사이트 만들기로 업로드하면 URL이 바뀔 수 있습니다.
6. 기존 Netlify URL에서 **관리자 Google 로그인 → 도시 등록 → 식당 등록 → 음식 종류 등록 → 삭제** 순으로 테스트하고, 다른 기기에도 서버 저장 정보가 보이는지 확인합니다. Firebase 실제 서버 연동 및 Google API 응답은 Netlify 사이트에서 최종 확인이 필요합니다.

## 중요 참고
- 기본 오키나와 41곳은 과거 자료 일부에 대략 좌표가 포함됩니다. 실제 길찾기 전에 개별 위치 확인이 필요합니다.
- 국가 목록은 국가/지역 코드이며, 전 세계 도시·지역 검색은 Google Places 데이터에 의존합니다. Google 검색 결과를 클릭해야 도시를 등록할 수 있습니다.
- Google Maps API는 브라우저에서 호출되므로 API 키는 공개될 수 있습니다. 반드시 **웹사이트 도메인 제한 및 API 서비스 제한**을 설정하세요.
- Firebase 웹 설정은 공개 구성 정보이지만 Firestore 규칙이 실제로 게시되어야 서버 저장 권한이 적용됩니다.
- 도시 삭제는 관리자만 사용할 수 있는 **파괴적인 작업**입니다. 테스트에는 불필요한 임시 도시를 사용하고, 실제 데이터는 먼저 백업하세요.
- 지도 API와 Places/Geocoding API는 사용량에 따라 요금이 발생할 수 있습니다.


## v6: 국가·도시 선택 동작 변경

- **첫 방문:** 브라우저에 이전 도시 선택 기록이 없으면, 등록된 국가·도시를 고르는 창이 먼저 열립니다.
- **재방문:** 같은 브라우저에서는 마지막으로 선택한 도시를 자동으로 엽니다. 다른 기기에서는 각자의 선택을 기억합니다.
- **신규 도시 등록 후:** 새 도시가 자동 선택되고 해당 지도로 이동합니다.
- **초기화:** 검색·지역·음식 필터만 초기화합니다. 현재 선택한 도시는 유지됩니다.
- **등록된 도시 삭제 후:** 저장된 도시 선택을 지우고 도시 선택창을 다시 열어 유효한 도시로 전환합니다.
- 첫 방문 확인을 다시 하려면 브라우저 사이트 데이터에서 `matjip-sammanri:last-city:v1` 로컬 저장 항목을 지워주세요.
- Netlify **기존 프로젝트 → Deploys → Drop new files**에 압축을 푼 사이트 폴더(파일 5개 포함)를 업로드하면 기존 사이트 URL을 유지합니다.
- Google Maps API 키와 Firebase 프로젝트 설정은 이 테스트 패키지에 포함되지 않으며, 설정 도구에서 사용자가 직접 입력해야 합니다.
- v7 운영 배포
