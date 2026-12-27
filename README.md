# koreaseyo-map — Koreaseyo 지도 페이지

인스타 프로필 링크용 한 장짜리 지도. 그달 게시물에 나온 장소를 모아 보여준다.
- `places.json` — 장소 목록 (이름·한글 이름·분류·설명·날짜/시간·가격·어느 게시물). 좌표는 OpenStreetMap Nominatim으로 찾았다
- `node build.mjs` → `index.html`(지도 페이지) + `koreaseyo-jan-2027.kml`(구글 내 지도 가져오기용)
- 지도: Leaflet + OpenStreetMap 타일 (출처 표기 필수). 장소마다 구글 지도·네이버지도 바로가기
- 새 게시물이 올라가면 places.json에 장소를 더하고 다시 build
- 사실(날짜·가격)은 카드뉴스와 같은 공식 확인 값만 쓴다
