/* 영화파일 서비스 워커
 * - 앱 껍데기(index.html·manifest·아이콘)는 캐시해 두고 바로 띄운다.
 * - data/videos.json 은 네트워크 우선: 새 목록을 먼저 받고, 네트워크가 없을 때만 마지막 목록을 쓴다.
 * - 유튜브 영상(iframe)·썸네일은 캐시하지 않는다. 원본은 항상 유튜브에서 직접 재생된다.
 */
const CACHE_NAME = 'moviefile-v17'; // v17: 2027-01-02 새벽 수집 — 새 영화 리뷰 11편(모두 197편) · v16: 쿠팡 파트너스 링크를 공식 딥링크(link.coupang.com/re/AFFSRP?pageKey={q}&lptag=AF1925764)로 원상복구 · v14: 중앙 house_ads 자사 정예 앱 7종(서식왕·세모판·운명·루미·모찌 캣 머지·별빛 용병단·스팟ON) + 쿠팡 카드 교차 배치(영상→쿠팡→서식왕→…)·카드 프레임 정리 · v13: 2026-12-27 매일 수집 — 새 영화 리뷰 10편(모두 186편) · v12: 2026-12-25 매일 수집 — 새 영화 리뷰 12편(모두 176편) · v11: 2026-12-24 매일 수집 — 새 영화 리뷰 12편(모두 164편) · v10: 2026-12-23 매일 수집 — 새 영화 리뷰 12편(모두 152편) · v9: 2026-12-22 매일 수집 — 새 영화 리뷰 12편(모두 140편) · v8: 상단 구글 로그인 버튼 제거 · v7: 목록 아래 쿠팡 파트너스(AF1925764) 장르별 한 줄 배너 ·  // v6: 2026-12-19 매일 수집 — 새 영화 리뷰 12편(모두 128편) // v5: 목록 머리줄에 👀 오늘 방문자 수 추가 ·  // v4: 광고 링크를 중앙 스위치(ads.json)에서 읽어 스토어 출시 시 자동 전환 · 크로스 광고 6개 앱(서식왕·급똥·오늘도 심장ON·세모판·고기없소·자재SOS) 순환 //  // v2: 2026-12-18 — 영화파일 첫 정식 배포(116편)
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './privacy.html',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './splash.webp',
  './icons/ad-geupddong.png',
  './icons/ad-seosikwang.png',
  './icons/ad-simjangon.png',
  './icons/ad-semopan.png',
  './icons/ad-gogieopso.png',
  './icons/ad-jajaesos.png',
  './pkl-rate.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // 유튜브·카카오 등 다른 사이트는 그대로 둔다 (영상은 절대 캐시하지 않음)
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선(브라우저 캐시도 건너뛰어 항상 최신 HTML), 실패하면 캐시된 앱 껍데기
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 영상 목록: 네트워크 우선, 실패 시 캐시
  if (url.pathname.endsWith('/data/videos.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // 그 밖의 같은 사이트 자원: 캐시 우선
  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request))
  );
});
