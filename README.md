# koreaseyo-map — Koreaseyo 지도 페이지

인스타 프로필 링크용 한 장짜리 지도. 그달 게시물에 나온 장소를 모아 보여준다.
- `places.json` — 장소 목록 (이름·한글 이름·분류·설명·날짜/시간·가격·어느 게시물). 좌표는 OpenStreetMap Nominatim으로 찾았다
- `node build.mjs` → `index.html`(첫 화면: 링크 모음, 프로필 링크가 가리키는 곳) + `map/index.html`(지도) + `map/koreaseyo-map.kml`(구글 내 지도 가져오기용)
- 링크 모음 버튼은 build.mjs 아래쪽 `LINKS`에 한 줄씩 더한다
- 주소·이름은 고정. 장소마다 `month`("2027-02" 등)를 넣으면 페이지 위에 그 달 버튼이 생기고, 처음엔 가장 최근 달이 보인다
- 지도: Leaflet + OpenStreetMap 타일 (출처 표기 필수). 장소마다 구글 지도·네이버지도 바로가기
- 새 게시물이 올라가면 places.json에 장소를 더하고 다시 build
- 사실(날짜·가격)은 카드뉴스와 같은 공식 확인 값만 쓴다
