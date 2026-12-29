const db = {
  ...course,
  ...guideData,
  files: lessonFiles,
  catalog: [window.codexUseCaseCategories, window.codexUseCases],
};
('use strict');
const $ = (k) => document.getElementById(k),
  all = (sel, node = document) => Array.from(node.querySelectorAll(sel));
const esc = (t) =>
  String(t ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const read = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  save = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  };
// Resolve screenshots against the shared reader, even after a locale URL change.
const siteRoot = new URL('../', document.currentScript.src);
const params = new URLSearchParams(location.search);
const initialLang = document.documentElement.lang === 'en' ? 'en' : read('codex101_lang');
let lang = (params.get('lang') || initialLang) === 'en' ? 'en' : 'ko',
  spot = 0,
  level = -1,
  category = 'all',
  search = '',
  gSearch = '',
  limit = 12,
  labNow = null,
  caseReturn = null,
  chosenTimer = read('c101-talk-message') || '';
let dark = (read('c101-talk-theme') || read('codex101_theme')) !== 'light';
const T = (a, b) => (lang === 'ko' ? a : b),
  pad = (i) => String(i).padStart(2, '0'),
  tr = (o, k) => (lang === 'ko' ? o[k] : o[k + 'En']);
const [cats, cases] = db.catalog,
  { intro, files } = db,
  pictures = Object.fromEntries(
    Object.entries(db.pictures).map(([key, path]) => [key, new URL(path, siteRoot).href]),
  );
const ico = (d, w = 18) =>
  `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const arrow = ico('M4 12h16m-7-7 7 7-7 7'),
  back = ico('M20 12H4m7-7-7 7 7 7'),
  down = ico('M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5'),
  cp = ico('M8 8h13v13H8zM16 5V3H3v13h2'),
  chev = ico('M5 9l7 7 7-7');
const marks = [
  'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
  'M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0ZM12 18v4',
  'M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-6 3v4',
  'M12 2a10 10 0 1 0 .001 20A10 10 0 0 0 12 2M12 7v5l4 2',
  'M2 12a10 10 0 1 0 .01-.01M2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20',
];
const glyph = (i) => ico(marks[i % 5], 20);
const btn = (k, s, p = false) =>
  `<a class="button${p ? ' primary' : ''}" href="#${esc(k)}">${s} ${arrow}</a>`;
const dl = (k, s, cl = 'action-link') => `<button class="${cl}" data-get="${k}">${down}${s}</button>`;
const kit = (cl = 'button') => dl(lang + 'kit', T('실습 폴더 받기', 'Practice kit'), cl);
const external = (url, txt, cl = 'inline') =>
  `<a class="${cl}" rel="noopener noreferrer" href="${esc(url)}" target="_blank">${esc(txt)} ↗</a>`;
const promptBlock = (s, lab = T('Codex에 이렇게 말해 보세요', 'Try this in Codex')) =>
  `<div class="panel"><div class="codehead"><span>${lab}</span><button class="clip">${cp} <span aria-live="polite">${T('복사', 'Copy')}</span></button></div><p class="request">${esc(s)}</p></div>`;
const img = (id, alt) =>
  `<button type="button" data-img="${id}" class="open-image" aria-label="${T('확대', 'Enlarge')} · ${esc(alt)}"><img src="${pictures[id]}" alt="${esc(alt)}"></button>`;
const fig = (id, caption) =>
  `<figure class="capture shot-${id}" data-photo="${id}">${img(id, caption)}<figcaption>${esc(caption)}</figcaption></figure>`;
const parts = () =>
  T(
    ['입문', '연결', '개인화', '자동화', '제작·배포'],
    ['Basics', 'Connect', 'Customize', 'Automate', 'Publish'],
  );
const labels = () =>
  T(
    [
      '내 파일로 시작하기',
      '다른 앱과 함께 쓰기',
      '내 방식대로 일 맡기기',
      '일을 정해진 시간에 맡기기',
      '내 사이트를 열고 운영하기',
    ],
    [
      'Start with your files',
      'Bring in other apps',
      'Make Codex work your way',
      'Set a schedule',
      'Launch and maintain a site',
    ],
  );
const tabs = () =>
  T(
    ['시작하기', '기능 가이드', '따라하기 실습', '업무별 활용 사례', 'OpenAI 담당자 팁', '전자책'],
    ['Start here', 'Guide', 'Practice', 'Use cases', 'OpenAI Team Tips', 'E-books'],
  );
const tipKey = 'openai-field-tips';
const ids = ['home', 'guide', 'practice', 'cases', tipKey, 'book'];
const compactTabs = () =>
  T(['홈', '가이드', '실습', '활용 사례'], ['Home', 'Guide', 'Practice', 'Cases']);
function navLabel(label, i) {
  const short = compactTabs()[i];
  return !short || short === label
    ? label
    : `<span class="navFull">${label}</span><span class="navSmall">${short}</span>`;
}
const officeLabel = () => T('업무별 예제 9개', '9 worked examples');
const chapters = () => db.articles[lang],
  lessons = () => db.labs[lang],
  jobs = () => db.jobs[lang],
  chName = (i) => intro[i][lang === 'ko' ? 0 : 1],
  chkey = (i) => chapters()[i].k;
function theme() {
  document.documentElement.classList.toggle('light', !dark);
  $('theme').innerHTML = ico(
    dark
      ? 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M12 7a5 5 0 1 0 .01 10A5 5 0 0 0 12 7'
      : 'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z',
  );
  $('theme').setAttribute(
    'aria-label',
    dark ? T('밝은 화면', 'Light mode') : T('어두운 화면', 'Dark mode'),
  );
}
const bookKey = 'codex101_ebook_dismissed_2026.12.14';
let noticeOff = read(bookKey) === '1';
function notice() {
  return `<div class="notice"><a href="#book"><b>${T('전자책 유료판 · 제7판', 'Paid e-book · 7th edition')}</b> <span>${T('2026.12.14 개정', 'Revised Dec 14, 2026')}</span> ${arrow}</a><button id="hideNotice" aria-label="${T('전자책 안내 닫기', 'Dismiss book announcement')}">×</button></div>`;
}
function syncSharePreview() {
  if (document.documentElement.lang !== lang) {
    for (const meta of all('head meta[data-other]')) {
      [meta.content, meta.dataset.other] = [meta.dataset.other, meta.content];
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    const alternate = document.querySelector(`link[hreflang="${lang}"]`);
    if (canonical && alternate) canonical.href = alternate.href;
    document.documentElement.lang = lang;
  }
  if (location.protocol === 'file:') return;
  const url = new URL(location.href);
  const leaf = url.pathname.endsWith('use-cases.html') ? 'use-cases.html' : '';
  url.pathname = siteRoot.pathname + (lang === 'en' ? 'en/' : '') + leaf;
  if (url.searchParams.has('lang')) url.searchParams.delete('lang');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}
function frame(i, title) {
  $('announcement').innerHTML = !noticeOff && i === 0 ? notice() : '';

  syncSharePreview();
  document.title = title + ' · Codex 101';
  $('head').innerHTML =
    `<nav aria-label="${T('주 메뉴', 'Main menu')}"><a aria-label="${T('Codex 101 홈', 'Codex 101 home')}" class="logo" href="#home">${ico('M3 5l7 7-7 7m10 0h8', 26)}Codex 101</a><div class="menu">${tabs()
      .map(
        (s, n) =>
          `<a href="#${ids[n]}" ${n === i ? 'class="selected" aria-current="page"' : ''}>${navLabel(s, n)}</a>`,
      )
      .join(
        '',
      )}</div><div class="links"><div class="langs">${['ko', 'en'].map((l) => `<button lang="${l}" aria-pressed="${l === lang}" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</div><button class="theme" id="theme"></button></div></nav><div id="reading" aria-hidden="true"></div>`;
  theme();
  $('foot').innerHTML =
    `<a href="#home">Codex 101 · shwna0329</a><span> / </span><a href="#changelog">${T('변경 기록', 'History')}</a><span> / </span>${external('https://learn.chatgpt.com/docs/app', T('공식 문서', 'Official docs'))}`;
}
const urlkey = () => {
  let k = location.hash.slice(1);
  try {
    k = decodeURIComponent(k);
  } catch {}
  return k || (location.pathname.endsWith('use-cases.html') ? 'cases' : 'home');
};
const crumb = (to, name) => `<a class="topback" href="#${to}">${back} ${name}</a>`;
const side = (toc, title, body) =>
  `<div class="water" id="reader"><div class="shell"><aside><button id="fold" class="fold" aria-expanded="false" aria-controls="toc">${title} ${chev}</button><div class="sticky" id="toc">${toc}</div></aside><article><div class="paper workpage labdoc" id="doc">${body}</div></article></div></div>`;
const row = (k, n, title, on = false, state = '') =>
  `<a class="course-link ${on ? 'sel' : ''}" href="#${k}" ${on ? 'aria-current="page"' : ''}><b>${n}</b><span>${esc(title)}</span>${state ? `<em>${state}</em>` : ''}</a>`;
const state = (l) => read('c101-talk-lab4-' + l.n) || '';
const count = (s) => lessons().filter((l) => state(l) === s).length;
const doneTitle = () => T('직접 완료', 'Completed'),
  triedTitle = () => T('예제 연습', 'Explored');
const resume = () =>
  lessons().find((l) => !state(l)) || lessons().find((l) => state(l) === 'sample') || lessons()[0];
const prog = () => count('done') + count('sample');
function meter() {
  const a = count('done'),
    b = count('sample');
  return `<div class="labbar"><strong>${T('내 진도', 'Your progress')}</strong><b>${a + b} <small>/ 15</small></b><div class="labline" role="progressbar" aria-label="${T('내 진도', 'Your progress')}" aria-valuemin="0" aria-valuemax="15" aria-valuenow="${a + b}"><i style="width:${(a * 100) / 15}%"></i><i style="width:${(b * 100) / 15}%"></i></div><div class="barlegend"><span>${doneTitle()} ${a}</span><span>${triedTitle()} ${b}</span></div></div>`;
}
const goLab = () =>
  btn(
    'lab' + resume().n,
    prog()
      ? T(resume().n + '강 이어서 하기', 'Resume lesson ' + resume().n)
      : T('첫 실습 시작하기', 'Start lesson 01'),
    true,
  );
const panels = () => [
  [
    'plugins',
    T('플러그인', 'Plugins'),
    'lab04',
    T('자주 쓰는 앱을 연결해 볼까요?', 'Connect a familiar app'),
  ],
  [
    'emptyform',
    T('예약 작업', 'Schedule'),
    'lab10',
    T('아침마다 새 소식을 받아 보세요.', 'Set a weekday briefing'),
  ],
  ['livehub', 'Sites', 'lab13', T('내 이름으로 링크 한 장을 만들어요.', 'Build a page for your links')],
];
function spotlight() {
  const [id, title, to, s] = panels()[spot];
  $('spot').innerHTML =
    `<div class="showcase" data-mode="${spot}"><div class="actual">${img(id, title)}</div><a class="showlink" href="#${to}"><span>${T(to.slice(3) + '강', 'Lesson ' + to.slice(3))}</span> ${s} ${arrow}</a></div>`;
  for (const b of all('[data-spot]')) b.setAttribute('aria-pressed', +b.dataset.spot === spot);
}
function hero(home) {
  const badge = home
    ? T('한국어 가이드', 'English guide')
    : T('5단계 · 15개 실습', '5 stages · 15 lessons');
  return `<section class="hero labcover"><div class="wrap"><div class="labhero">
 <div class="bigintro"><div class="kicker"><i></i>Codex 101<span></span>${badge}</div><h1>${home ? T('처음 쓰는 Codex,<br><span>파일 하나로 시작해요.</span>', 'New to Codex?<br><span>Start with one file.</span>') : T('파일 정리부터<br><span>첫 사이트 배포까지</span>', 'From your first file<br><span>to a published site</span>')}</h1>
 <p>${home ? T('회의 메모에서 할 일을 뽑고, 매주 쓸 보고서를 만들어요.<br class="optional"> 코딩을 몰라도 익숙한 일부터 함께 해 볼 수 있어요.', 'Turn notes into tasks or build a weekly report. Start with work you already know. No coding experience needed.') : T('실제 Codex 화면을 보며 따라 해 보세요.<br class="optional"> 매일 한 가지씩 내 일에 써 볼 기능을 익혀요.', 'Follow real Codex screenshots and try one new skill at a time.')}</p>
 <div class="hero-actions">${home ? btn(read('last-guide') || 's1', read('last-guide') ? T('읽던 장 이어보기', 'Continue reading') : T('가이드 읽기', 'Read the guide'), true) + btn('practice', T('실습 둘러보기', 'See lessons')) : goLab() + kit()}</div>
 <a class="startHelp" href="${home ? '#s5' : '#coach'}">${home ? T('아직 설치하지 않았다면', 'Get the desktop app') : T('실습 도우미와 시작하기', 'Meet your practice coach')} ${arrow}</a></div>
 <div class="spotlight"><div class="spotmenu" role="group" aria-label="${T('화면 미리보기', 'Previews')}">${panels()
   .map((q, i) => `<button data-spot="${i}">${q[1]}</button>`)
   .join('')}</div><div id="spot"></div></div>
 </div></div></section>`;
}
const gGroups = () =>
  T(
    ['처음 만나는 Codex', '내 환경에서 시작하기', '작업 방식과 권한', '자동화와 활용', '더 알아보기'],
    [
      'Meet Codex',
      'Set up your workspace',
      'Controls and permissions',
      'Automate and extend',
      'Keep exploring',
    ],
  );
const ranges = [0, 4, 9, 15, 18, 21];
function guideNav(i) {
  return (
    crumb('guide', T('가이드 전체', 'All chapters')) +
    row('start-here', '↳', T('읽는 순서와 용어', 'How to use this guide'), i === -1) +
    chapters()
      .map(
        (a, j) =>
          (ranges.includes(j) ? `<h4>${gGroups()[ranges.indexOf(j)]}</h4>` : '') +
          row(a.k, pad(j + 1), chName(j), i === j),
      )
      .join('') +
    row('changelog', '↳', T('변경 기록', 'Update history'), i === -2)
  );
}
const jump = (group, links, add = '') =>
  `<div class="rail"><div class="railbody">${add}<div class="jump">${group.map((v, i) => `<button data-jump="${i}" class="t${i}">${glyph(i)}<span>${v}</span><small>${links[i]}</small></button>`).join('')}</div><a href="#coach" class="coachlink">${glyph(2)}<b>${T('실습 도우미', 'Practice coach')}</b>${arrow}<span>${T('Codex 안에서 한 단계씩 배우기', 'Get help inside Codex')}</span></a></div></div>`;
function shortcuts() {
  const names = T(
    ['설치', '앱 둘러보기', '권한 확인', '첫 요청'],
    ['Setup', 'App tour', 'Permissions', 'First request'],
  );
  return `<div class="fastline"><div class="fastinner"><strong>${T('처음 쓰는 순서', 'First steps')}</strong><div>${[5, 7, 10, 17].map((n, j) => `<a href="#s${n}"><b>${pad(n)}</b>${names[j]}</a>`).join(arrow)}</div><a class="moresteps" href="#start-here">${T('읽는 순서와 용어', 'How to use this guide')} ${arrow}</a></div></div>`;
}
function overviewPage() {
  const info = db.overview[lang];
  return side(
    guideNav(-1),
    T('가이드 목차', 'Guide chapters'),
    `${crumb('guide', tabs()[1])}<h1 class="docTitle">${T('처음이라면 이 순서로 읽어 보세요', 'Your first steps in Codex')}</h1><section class="source overview">${info.body}</section><div class="footnav">${btn('s5', T('05　설치하기', '05　Install the app'), true)}${btn('lab01', T('첫 실습 시작하기', 'Start lesson 01'))}</div>`,
  );
}
function historyPage() {
  const changes = db.overview[lang].log;
  return side(
    guideNav(-2),
    T('가이드 목차', 'Guide chapters'),
    `${crumb('guide', tabs()[1])}<h1 class="docTitle">${esc(changes.title)}</h1><section class="source overview">${changes.body}</section><div class="footnav">${btn('current-updates', T('주요 변경 사항', 'What’s new'), true)}${btn('guide', tabs()[1])}</div>`,
  );
}
function starts() {
  const paths = T(
    [
      ['기능 가이드', '21장', '설치, 권한, 모델과 설정이 궁금할 때 원하는 장을 골라 읽어요.'],
      ['따라하기 실습', '15강', '가상의 독서 모임을 운영하며 엑셀, 예약 작업, Sites를 직접 써 봐요.'],
      ['업무별 활용 사례', '117개', '직무와 업무로 사례를 찾고 내게 맞게 요청을 고쳐 보세요.'],
    ],
    [
      ['Guide', '21 chapters', 'Find the right settings, explore the app or read about permissions.'],
      ['Practice', '15 lessons', 'Run a book club with spreadsheets, scheduled tasks and Sites.'],
      ['Use cases', '117 examples', 'Find a workflow and adapt a starter prompt to your role.'],
    ],
  );
  return (
    hero(true) +
    shortcuts() +
    `<div class="water"><div class="homewrap"><h2>${T('오늘은 어디서 시작할까요?', 'Where would you like to begin?')}</h2><div class="pathgrid">${paths.map(([title, n, d], j) => `<a href="#${ids[j + 1]}" class="t${j}"><div>${glyph(j)}<small>${n}</small>${arrow}</div><h3>${title}</h3><p>${d}</p></a>`).join('')}</div>
 <div class="starter"><div><div class="eyebrow">${T('첫 대화 · 3분', 'First chat · 3 min')}</div><h2>${T('회의가 끝났어요. 누가 뭘 하기로 했죠?', 'The meeting is over. Who’s doing what?')}</h2><p>${T('준비할 파일은 없어요. 예시처럼 짧은 메모를 붙여 넣고, 결정한 내용과 아직 정하지 못한 일을 나눠 달라고 해 보세요.', 'No files needed. Paste this short note and ask Codex to separate decisions from open questions.')}</p>${promptBlock(T('다음 메모에서 할 일, 담당자, 기한을 표로 정리해 줘. 정하지 않은 건 미정으로 적어 줘.\\n\\n수요일까지 유리가 사진 6장을 고르고, 다온은 금요일에 모바일 화면을 확인하기로 했어. 누가 게시할지는 다음 회의에서 정해.', 'Make a table of tasks, owners and deadlines. Leave missing decisions open.\\n\\nYuri will select six photos by Wednesday. Daon will check the mobile page on Friday. We’ll choose who publishes at the next meeting.').replaceAll('\\n', '\n'))}</div><div>${fig('tasks', T('같은 상황에 대화 몇 줄을 더해 만든 실제 예시예요. 마지막 게시 담당자는 미정으로 남겨 뒀어요.', 'A longer version of this example in the Korean app. The final publisher is still undecided.'))}${btn('tasks', T('팀 대화 예제 보기', 'Open the team chat example'))}</div></div>
 <div class="starter"><div>${fig('project', T('연습 폴더 전체를 프로젝트로 추가해 주세요.', 'Choose the whole extracted practice folder as your project.'))}</div><div><div class="eyebrow">${T('실습 준비', 'Before lesson 01')}</div><h2>${T('연습은 이 폴더 안에서 해요.', 'A folder of your own to experiment in.')}</h2><p>${T('압축을 풀면 ‘자료’와 ‘비교용’이 보여요. 먼저 자료만 가지고 해 보고, 결과가 나오면 비교용 파일과 맞춰 보세요. 실습 도우미가 어려운 부분을 한 단계씩 짚어 줘요.', 'Unzip the kit and open Codex-101. Start with Materials, then compare your result against Examples. The project includes a coach if you get stuck.')}</p><div class="footnav">${kit('button primary')}${btn('coach', T('도우미 사용법', 'Use the coach'))}</div></div></div></div></div>`
  );
}
function mapPage(guide) {
  const g = guide ? gGroups() : parts(),
    gr = guide ? ranges : [0, 3, 6, 9, 12, 15];
  return (
    (guide ? '' : hero(false)) +
    `<div class="water"><div class="labgrid ${guide ? 'guidemap' : ''}">${jump(
      g,
      g.map((_, i) => gr[i] + 1 + '–' + gr[i + 1]),
      guide ? `<div class="eyebrow">${T('전체 21장', '21 chapters')}</div>` : meter(),
    )}
 <div class="chaplist">${guide ? `<h1 class="docTitle">${T('어떤 기능이 궁금하세요?', 'What would you like to learn?')}</h1><p>${T('처음에는 1장부터, 막힌 곳이 있다면 해당 기능부터 읽어 보세요.', 'Start with chapter one or jump straight to the control you need.')}</p><div class="guidetips"><a href="#start-here">${T('읽는 순서와 용어', 'How to use this guide')} ${arrow}</a><a href="#current-updates">${T('주요 변경 사항', 'What’s new')} ${arrow}</a><a href="#changelog">${T('변경 기록', 'Update history')} ${arrow}</a></div><input type="search" class="searchbox" id="gsearch" value="${esc(gSearch)}" placeholder="${T('제목과 본문 검색  ·  예: 승인, 모델, MCP', 'Search titles and text, e.g. model or MCP')}" aria-label="${T('가이드 검색', 'Search guide')}"><div id="emptyGuide" hidden>${T('검색어를 달리해 보세요.', 'Try another search term.')}</div>` : `<div class="labtop"><h2>${T('따라하기 실습', 'Practice lessons')}</h2><a href="#office">${officeLabel()} ${arrow}</a></div>`}
 ${g
   .map(
     (
       v,
       i,
     ) => `<section class="unit t${i}" id="u${i}"><h3><i>${glyph(i)}</i><span>${guide ? pad(i + 1) : v}</span>${guide ? v : labels()[i]}</h3><div class="labrows">
 ${Array.from({ length: gr[i + 1] - gr[i] }, (_, x) => gr[i] + x)
   .map((j) => {
     if (guide)
       return `<a class="labrow guideitem" data-idx="${j}" href="#${chkey(j)}"><b>${pad(j + 1)}</b><span>${chName(j)}<small>${intro[j][T(2, 3)]}</small></span>${arrow}</a>`;
     const l = lessons()[j],
       u = state(l);
     return `<a class="labrow" href="#lab${l.n}"><b>${l.n}</b><span>${l.title}</span><small>${l.tool}</small><em class="${u}">${u === 'done' ? doneTitle() : u ? triedTitle() : l.time + T('분', ' min')}</em>${arrow}</a>`;
   })
   .join('')}</div></section>`,
   )
   .join('')}
 <div class="endbox">${guide ? btn('practice', T('실습으로 이어가기', 'Go to practice')) : btn('cases', T('내 업무에 맞는 사례 찾기', 'Find a use case'))}</div></div></div></div>`
  );
}
const filterGuide = () => {
  all('.guideitem').forEach((a) => {
    const j = +a.dataset.idx;
    a.hidden = ![
      intro[j].join(' '),
      ...['ko', 'en'].map((k) => db.articles[k][j].body.replace(/<[^>]*>/g, ' ')),
    ]
      .join(' ')
      .toLowerCase()
      .includes(gSearch.trim().toLowerCase());
  });
  all('.unit').forEach((u) => (u.hidden = !u.querySelector('.guideitem:not([hidden])')));
  $('emptyGuide').hidden = !!document.querySelector('.guideitem:not([hidden])');
};
// Chapter 20 and its original deep links share one collection and one set of sources.
function tipPage(j) {
  const d = chapters()[j],
    info = intro[j],
    rel = lessons()[Number(info[9]) - 1];
  const heading = T('작성자나 키워드로 검색', 'Search by author or topic');
  return `<div class="water" id="reader"><div class="homewrap tips">
 <div class="eyebrow"><a href="#guide">${tabs()[1]}　${pad(j + 1)}</a></div>
 <h1 class="docTitle">${chName(j)}</h1>
 <p>${T('OpenAI 팀이 공개한 글에서 내 업무에 써 볼 만한 방법을 찾아보세요. 이름이나 주제로 검색하고, 원문에서 실제로 어떻게 썼는지 확인할 수 있어요.', 'Explore how people at OpenAI use Codex. Search by name or topic and follow the links to their original posts.')}</p>
 <div class="tipTools"><input id="tipSearch" class="searchbox" type="search" placeholder="${heading}" aria-label="${heading}" aria-controls="tipResults"><span id="tipCount" role="status"></span></div>
 <div id="tipEmpty" hidden>${T('일치하는 팁이 없어요. 다른 이름이나 키워드로 찾아보세요.', 'No matching tips. Try a different name or topic.')}</div>
 <section id="tipResults" class="source"></section>
 <section id="tipNotes" class="source">${d.body}</section>
 <div class="starter"><div><div class="eyebrow">${T('직접 해 보기', 'Try it yourself')}</div><h2>${info[T(2, 3)]}</h2><p>${info[T(4, 5)]}</p>${btn('lab' + rel.n, rel.title)}</div><div>${fig(info[8], info[T(6, 7)])}</div></div>
 <div class="nextLinks">${crumb(chkey(j - 1), T('이전 장', 'Previous chapter'))}${btn(chkey(j + 1), chName(j + 1))}</div>
 </div></div>`;
}
function bindTips() {
  const input = $('tipSearch'),
    box = $('tipResults'),
    notes = $('tipNotes');
  const cards = all('.orig-field-tip-card', notes);
  // Expose the full archive, including posts previously hidden inside a disclosure.
  box.append(...cards);
  all('.orig-field-tip-grid,details.orig-guide-details', notes).forEach((el) => el.remove());
  const text = cards.map((el) => el.textContent.toLocaleLowerCase());
  input.oninput = () => {
    const words = input.value.trim().toLocaleLowerCase().split(/\s+/);
    let found = 0;
    cards.forEach((card, i) => {
      card.hidden = !words.every((word) => text[i].includes(word));
      if (!card.hidden) found++;
    });
    $('tipEmpty').hidden = found !== 0;
    $('tipCount').textContent = T(
      found + ' / ' + cards.length + '개',
      found + ' / ' + cards.length + ' tips',
    );
    notes.hidden = !!input.value.trim();
    updateProgress();
  };
  input.oninput();
}

function chapter(j) {
  const d = chapters()[j],
    row101 = intro[j],
    rel = lessons()[+row101[9] - 1];
  save('last-guide', d.k);
  const h = `${crumb('guide', T('기능 가이드', 'Guide'))}<div class="eyebrow">${T('가이드', 'Chapter')} ${pad(j + 1)} / 21</div>
 <h1 class="docTitle">${chName(j)}</h1><div class="opening"><h2>${row101[T(2, 3)]}</h2><p>${row101[T(4, 5)]}</p></div>
 ${fig(row101[8], row101[T(6, 7)])}<a class="related" href="#lab${rel.n}">${glyph(rel.g)}<span><small>${T('바로 해 보기', 'Related lesson')} · ${rel.n}</small>${rel.title}</span>${arrow}</a>
 <section class="source"><div class="eyebrow">${T('자세히 알아보기', 'In depth')}</div><h2>${esc(d.title)}</h2>${d.body}</section>
 <div class="nextLinks">${j ? crumb(chkey(j - 1), T('이전 장', 'Previous')) : ''}${j < 20 ? btn(chkey(j + 1), pad(j + 2) + '　' + chName(j + 1), true) : btn('practice', T('실습 시작하기', 'Start practicing'), true)}</div>`;
  return side(guideNav(j), T('가이드 목차', 'Guide chapters') + ' · ' + pad(j + 1) + ' / 21', h);
}
function lnav(n) {
  return (
    crumb('practice', T('실습 전체', 'All lessons')) +
    meter() +
    row('coach', '＋', T('실습 도우미', 'Practice coach'), n === 0) +
    lessons()
      .map(
        (l, j) =>
          (j % 3 === 0 ? `<h4>${l.g + 1} · ${parts()[l.g]}</h4>` : '') +
          row('lab' + l.n, l.n, l.title, n === j + 1, state(l) ? (state(l) === 'done' ? '✓' : '◐') : ''),
      )
      .join('')
  );
}
const launch = () =>
  T(
    '이 프로젝트의 .agents/skills/codex101/SKILL.md를 읽고 Codex 101 실습을 한 단계씩 안내해 줘.',
    'Read .agents/skills/codex101/SKILL.md in this project and guide me through Codex 101 one step at a time.',
  );
const coachopts = () =>
  T(
    [
      '처음부터 시작해 줘.',
      '어디까지 했지? 이어서 해 보자.',
      '10번 예약 작업부터 배우고 싶어.',
      '내 업무에 맞게 바꿔 보자.',
    ],
    [
      'Start from the beginning.',
      'Resume where I left off.',
      'Start at lesson 10, scheduled tasks.',
      'Adapt an exercise to my work.',
    ],
  );
function coach() {
  return side(
    lnav(0),
    T('실습 목차', 'Lesson list'),
    `${crumb('practice', tabs()[2])}<div class="eyebrow">codex101 · ${T('프로젝트 스킬', 'Project skill')}</div><h1 class="docTitle">${T('한 단계씩 같이 해 봐요.', 'Meet your practice coach.')}</h1><p>${T('연습용 파일과 단계별 안내를 한 폴더에 넣었어요. 도우미에게 시작할 번호를 말하거나, 막힌 곳에서 힌트를 요청할 수 있어요.', 'The kit includes sample inputs, worked examples and a project skill. Pick a lesson or ask for a small hint when you’re stuck.')}</p><h2>1. ${T('압축을 풀고 Codex-101을 열어요.', 'Unzip and open Codex-101.')}</h2><p>${T('안쪽의 자료 폴더만 고르면 도우미를 찾을 수 없어요. 숨겨진 .agents 폴더까지 포함된 프로젝트 전체를 열어 주세요.', 'Choose the whole project, including its hidden .agents folder. Opening only Materials leaves the coach behind.')}</p><div class="footnav">${kit('button primary')}</div>${fig('project', T('소스 폴더에 압축을 푼 프로젝트를 추가해요.', 'Add the extracted project as your source folder.'))}
 <h2>2. ${T('시작할 곳을 골라 주세요.', 'Tell the coach where to begin.')}</h2><p>${T('새 대화에서 codex101 스킬을 고르거나 아래 문장을 보내세요. CLI에서는 $codex101을 입력해도 돼요.', 'Choose codex101 from the skills list or send the text below in a new chat. In the CLI you can type $codex101.')}</p>
 <div class="hintlist">${coachopts()
   .map((v, i) => `<button data-coach="${i}" aria-pressed="false">${v}</button>`)
   .join('')}</div><div id="coachbox">${promptBlock(launch())}</div>
 <h2>3. ${T('결과를 확인해 달라고 해요.', 'Ask for a check.')}</h2><p>${T('“결과/02 파일을 보고 계산이 맞는지 알려 줘”처럼 부탁해 보세요. 화면에서만 확인한 내용은 직접 알려 주세요. 도우미는 연습 폴더의 학습기록.md에 다음 단계를 적어요.', 'Try “Check my calculations in Results/02.” Tell the coach what you observed for tasks that only happen on screen. It can record your next step in Progress.md.')}</p><p>${T('이 페이지 진도는 브라우저에 저장돼요. 앱의 기록과 자동으로 동기화되지는 않아요.', 'Browser progress is local. It does not sync automatically with the practice folder.')}</p><div class="footnav">${goLab()}</div>`,
  );
}
function sandbox(n) {
  const box = (v) =>
    `<div class="rehearse" id="tryit"><div class="eyebrow">${T('이 페이지에서 연습하기', 'Try it here')}</div>${v}<p class="tip">${T('이 연습은 실제 계정이나 사이트를 변경하지 않아요.', 'This practice area makes no changes to your account or site.')}</p></div>`;
  if (n === 3)
    return box(
      `<h3>${T('마지막에 보일 문구를 바꿔 보세요.', 'Change the ten-second warning.')}</h3><input id="phrase" maxlength="36" aria-label="${T('마지막 문장', 'Warning text')}" value="${esc(chosenTimer || T('마지막 한 문장!', 'One last sentence!'))}"><div class="simrow"><button class="button" id="runtimer">${T('마지막 10초 보기', 'Try the last 10 seconds')}</button></div><iframe id="timer" title="${T('발표 타이머', 'Practice timer')}" sandbox="allow-scripts"></iframe>${dl(lang + 'ex03', T('내 문구로 타이머 받기', 'Save my timer'))}`,
    );
  if (n < 10) return '';
  const inst = T(['평일 아침 9시', '매주 금요일 오후 5시'], ['9 am on weekdays', '5 pm on Fridays']);
  const msg = '<p role="status" id="simmsg"></p>';
  if (n < 12)
    return box(
      `<h3>${T(inst[n - 10] + '로 맞춰 보세요.', 'Set it to ' + inst[n - 10] + '.')}</h3><div class="fakeform"><label>${T('반복', 'Repeat')}<select id="period">${T(
        ['매일', '평일', '매주 금요일'],
        ['Daily', 'Weekdays', 'Fridays'],
      )
        .map((v) => `<option>${v}</option>`)
        .join(
          '',
        )}</select></label><label>${T('한국 시간', 'Korea time')}<input id="at" type="time" value="09:00"></label></div>${msg}`,
    );
  if (n === 12)
    return box(
      `<h3>${T('휴가 동안 알림을 쉬게 하려면?', 'Taking a week off?')}</h3><div class="simrow"><span>${T('아침 뉴스', 'Morning news')} · <b id="pausestate" role="status">${T('실행 중', 'Active')}</b></span><button id="pause" class="button" aria-pressed="false">${T('일시정지', 'Pause')}</button></div>`,
    );
  const names =
    n === 13
      ? T(['작은 화면', '넓은 화면'], ['Narrow', 'Wide'])
      : n === 14
        ? T(['전체 공개', '초대한 사람만'], ['Public', 'Invited only'])
        : T(['수정 전', '수정 후'], ['Before', 'After']);
  return box(
    `<h3>${n === 14 ? T('팀 한 명에게만 초안을 보여 주세요.', 'Share a draft with a single teammate.') : n === 13 ? T('작은 화면에서도 링크가 보이나요?', 'Can you reach both links on a phone?') : T('버튼 순서만 바뀌었나요?', 'Did only the order change?')}</h3><div class="simrow">${names.map((s, i) => `<button data-version="${i}" class="button" aria-pressed="${!i && n !== 14}">${s}</button>`).join('')}</div>${n === 14 ? msg : `<div class="simsite" id="simsite"><strong>shwna0329</strong><p>${T('내 일을 조금씩 가볍게 만드는 Codex 사용법을 나눠요.', 'Practical Codex lessons for everyday work.')}</p><div><a href="#home">Codex 101 ${arrow}</a><a href="#cases">${T('업무 사례', 'Work examples')} ${arrow}</a></div></div>`}`,
  );
}
function finish(l) {
  let s = state(l);
  return `<h3>${T('어디까지 해 봤나요?', 'How did you practice?')}</h3><p>${s ? T('이 브라우저에 기록했어요.', 'Saved in this browser.') : T('직접 기능을 써 봤는지, 예제로 살펴봤는지 남겨 두세요.', 'Record whether you tried the tool yourself or explored the example.')}</p><div class="finbuttons">${['done', 'sample'].map((v, j) => `<button class="button" data-state="${v}" aria-pressed="${v === s}">${v === s ? '✓ ' : ''}${j ? triedTitle() : doneTitle()}</button>`).join('')}${s ? `<button data-state="" class="clearstate">${T('기록 지우기', 'Clear')}</button>` : ''}</div>`;
}
const list = (arr) =>
  `<ul class="verify">${arr
    .filter(Boolean)
    .map((t) => `<li>${esc(t)}</li>`)
    .join('')}</ul>`;
// Each practice lesson joins one chapter to one published use case.
const pairs = [
  [5, 'organize-lesson-unit-folder'],
  [17, 'consolidate-spreadsheets'],
  [7, 'qa-your-app-with-computer-use'],
  [18, 'manage-your-inbox'],
  [14, 'meeting-prep-briefs'],
  [15, 'generate-slide-decks'],
  [12, 'project-teammate'],
  [18, 'reusable-codex-skills'],
  [20, 'draft-prds-from-sources'],
  [16, 'daily-work-brief'],
  [16, 'weekly-work-summary'],
  [16, 'collect-and-schedule-team-requests'],
  [7, 'build-student-website'],
  [10, 'deploy-app-or-website'],
  [15, 'build-workshop-practice-site'],
];
function companion(n) {
  const [chapter, slug] = pairs[n - 1],
    x = cases.find((c) => c.id === slug);
  return `<div class="connectLinks"><a href="#${chkey(chapter - 1)}"><small>${T('가이드', 'Guide')} ${pad(chapter)}</small><span>${chName(chapter - 1)}</span>${arrow}</a>
 <a href="#${slug}"><small>${T('업무 사례', 'Use case')}</small><span>${esc(tr(x, 'title'))}</span>${arrow}</a></div>`;
}
function practiceFor(x) {
  let j = pairs.findIndex((q) => q[1] === x.id);
  if (j < 0)
    j =
      ({
        today: 5,
        code: 7,
        ui: 3,
        data: 2,
        ops: 11,
        security: 9,
        apple: 3,
        science: 9,
        strategy: 6,
        finance: 2,
        sales: 5,
        education: 1,
      }[x.category] || 1) - 1;
  const lab = lessons()[j];
  return `<a class="related" href="#lab${lab.n}">${glyph(lab.g)}<span><small>${T('이 기능을 연습해 보세요', 'Practice a related skill')} · ${lab.n}</small>${lab.title}</span>${arrow}</a>`;
}
function lesson(l) {
  labNow = l;
  const n = +l.n,
    more = jobs().find((t) => t.key === l.related),
    m = lang + l.n;
  const h = `<div class="t${l.g}">${crumb('practice', tabs()[2])}<div class="lessonMeta"><span class="gradeName">${parts()[l.g]} ${l.n}</span><span>${l.tool}</span><span>${l.time}${T('분', ' min')}</span></div>
 <h1 class="docTitle">${l.title}</h1><p>${l.lead}</p><div class="lessonGoal">${glyph(l.g)}<span>${l.ready}</span></div>
 <div class="labfiles">${kit('action-link')}<a href="#coach" class="action-link">${T('도우미 사용법', 'Use the coach')} ${arrow}</a></div>
 <details class="singlefiles"><summary>${T('자료', 'Materials')}/${l.n}　·　${l.sources.length}${T('개 파일', l.sources.length === 1 ? ' file' : ' files')}</summary><p>${l.sources.join(' · ')}</p>${dl(lang + 'in' + l.n, T('이 자료만 받기', 'Get lesson files'))}</details>
 ${l.steps
   .map(
     (s, i) => `<section class="labstep"><h2><b>${i + 1}</b>${s.head}</h2><p>${s.text}</p>
 ${n === 10 && i === 1 ? fig('scheduledmenu', T('한국어 앱의 더 보기 → 예약 메뉴예요.', 'In this Korean sidebar, the second item under More is Scheduled.')) : ''}
 ${n === 3 && i === 0 ? fig('request', T('발표용 타이머를 요청하는 화면이에요. 이번 실습에서는 위 문장처럼 저장할 폴더까지 적어 주세요.', 'The composer shows a timer request in Korean. Use the prompt in this step to specify the output folder.')) : ''}
 ${n === 3 && i === 1 ? fig('toolbaractive', T('화면 선택 도구를 켠 모습이에요.', 'The browser selection tool is active.')) : ''}
 ${s.prompt ? promptBlock(s.prompt, i === 2 && n >= 14 ? T('배포를 원할 때만 보내세요', 'Only send when ready to deploy') : (n === 10 && i === 2) || (n === 11 && i === 1) ? T('예약 설정에 넣을 요청', 'Scheduled task instructions') : undefined) : ''}${s.pic ? fig(s.pic, s.cap) : ''}</section>`,
   )
   .join('')}
 ${sandbox(n)}<h2>${T('여기까지 확인해 보세요.', 'Check your work')}</h2>${list(l.checks)}
 <div class="outlink">${dl(lang + 'ex' + l.n, T('비교용 파일 받기', 'Get sample result'))}<span>${l.example}</span></div>
 <details><summary>${T('화면이 다르거나 결과가 달라요.', 'Seeing something different?')}</summary><p>${l.help}</p>${external('https://learn.chatgpt.com/docs/' + l.ref, T('공식 설명 보기', 'Read the documentation'))}</details>
 <details><summary>${T('도우미와 이 실습 이어서 하기', 'Continue with the coach')}</summary>${promptBlock(launch() + T(' ' + l.n + '번부터 안내해 줘.', ' Start at lesson ' + l.n + '.'))}</details>
 ${companion(n)}
 <div id="finish" class="finishbox" aria-live="polite">${finish(l)}</div>
 <div class="nextLinks">${n > 1 ? crumb('lab' + pad(n - 1), T('이전 실습', 'Previous')) : crumb('practice', T('전체 목록', 'All lessons'))}${n === 15 ? btn('practice', T('진도 보기', 'See progress'), true) : btn('lab' + pad(n + 1), lessons()[n].title, true)}</div>
 ${more ? `<p class="tip">${T('업무에 적용하기', 'Related example')}　<a href="#${more.key}">${more.title} →</a></p>` : ''}</div>`;
  return side(lnav(n), T('실습 목차', 'Lessons') + ' · ' + l.n + ' / 15', h);
}
function exercise() {
  if ($('at')) {
    const sync = () => {
      let ok =
        $('period').selectedIndex === (+labNow.n === 10 ? 1 : 2) &&
        $('at').value === (+labNow.n === 10 ? '09:00' : '17:00');
      $('simmsg').textContent = ok
        ? T('맞았어요! 한국 시간 기준이에요.', 'Correct! The time is in Korea Standard Time.')
        : T('현재 설정은 ', 'Current setting · ') + $('period').value + ' ' + $('at').value;
      $('simmsg').classList.toggle('good', ok);
    };
    $('at').oninput = sync;
    $('period').onchange = sync;
    sync();
  }
  if ($('timer')) {
    const test = (run) =>
      $('timer').contentWindow.postMessage({ test: run, warning: $('phrase').value }, '*');
    $('timer').onload = () => test(false);
    $('timer').srcdoc = decode(files[lang + 'ex03'][1]);
    $('runtimer').onclick = () => test(true);
    $('phrase').oninput = () => {
      chosenTimer = $('phrase').value;
      save('c101-talk-message', chosenTimer);
      test(false);
    };
  }
  if ($('pause'))
    $('pause').onclick = () => {
      let on = $('pause').getAttribute('aria-pressed') === 'true';
      $('pause').setAttribute('aria-pressed', !on);
      $('pause').textContent = on ? T('일시정지', 'Pause') : T('재개', 'Resume');
      $('pausestate').textContent = on ? T('실행 중', 'Active') : T('일시정지됨', 'Paused');
    };
  for (const b of all('[data-version]'))
    b.onclick = () => {
      for (const a of all('[data-version]')) a.setAttribute('aria-pressed', a === b);
      const v = +b.dataset.version === 1;
      if ($('simmsg'))
        $('simmsg').textContent = v
          ? T(
              '맞았어요. 초대한 계정으로 로그인해야 해요.',
              'Correct. The invited account needs to sign in.',
            )
          : T(
              '팀 밖에서도 볼 수 있어요. 범위를 좁혀 보세요.',
              'Anyone could open it. Try a narrower audience.',
            );
      else $('simsite').classList.toggle(labNow.n === '13' ? 'wider' : 'rev', v);
    };
}
const catName = (k) => tr(cats.find((v) => v.id === k) || {}, 'label') || k;
const difficulty = (o) =>
  T({ Easy: '입문', Intermediate: '중급', Advanced: '고급' }[o.difficulty], o.difficulty);
const searchable = cases.map((x) =>
  [
    x.title,
    x.titleEn,
    x.summary,
    x.summaryEn,
    x.prompt,
    x.official.promptEn,
    ...x.official.skills.map((v) => v.name),
    x.when,
    x.whenEn,
    x.output,
    x.outputEn,
    ...(x.official.bestForEn || []),
  ]
    .join(' ')
    .toLowerCase(),
);
function caseMenu() {
  return `<div class="casearea water"><div class="homewrap"><div class="eyebrow">${T('12개 분야 · 117개 사례', '12 categories · 117 use cases')}</div><h1 class="docTitle">${T('어떤 일을 맡겨 볼까요?', 'What’s on your to-do list?')}</h1>
 <p>${T('자주 쓰는 도구나 오늘 할 일로 찾아보세요. 직접 연습하고 싶다면 예제 파일이 있는 9가지 업무도 준비했어요.', 'Search by task or tool. For hands-on practice, try nine worked examples with sample data.')}</p>
 <div class="barsearch"><input type="search" class="searchbox" id="csearch" aria-label="${T('사례 검색', 'Search use cases')}" value="${esc(search)}" placeholder="${T('회의록, 발표자료, Google Drive…', 'Meeting notes, slides, Google Drive…')}">${btn('office', officeLabel())}</div>
 <div class="casegrid"><div class="category"><div class="catsticky">${[['all', T('전체 보기', 'All topics')], ...cats.map((v) => [v.id, tr(v, 'label')])].map(([k, s]) => `<button data-cat="${k}" aria-pressed="${category === k}"><span>${esc(s)}</span><small>${k === 'all' ? cases.length : cases.filter((x) => x.category === k).length}</small></button>`).join('')}</div></div><div id="caseResults"></div></div></div></div>`;
}
const matches = () =>
  cases.filter(
    (x, j) =>
      (category === 'all' || x.category === category) &&
      searchable[j].includes(search.toLowerCase().trim()),
  );
function showCases() {
  let rows = matches();
  $('caseResults').innerHTML =
    `<div class="resulttotal"><b role="status">${T(rows.length + '개 사례', rows.length + ' results')}</b><button data-reset>${T('필터 초기화', 'Clear filters')}</button></div>
 <div class="caserows">${
   rows
     .slice(0, limit)
     .map(
       (x) =>
         `<a class="caserow" href="#${x.id}"><div><small>${esc(catName(x.category))}　·　${difficulty(x.official)}</small><h3>${esc(tr(x, 'title'))}</h3><p>${esc(tr(x, 'summary'))}</p></div>${arrow}</a>`,
     )
     .join('') ||
   `<p class="noresults">${T('일치하는 사례가 없어요. 다른 단어나 분야를 선택해 보세요.', 'No match. Try a different word or category.')}</p>`
 }</div>
 ${rows.length > limit ? `<button class="button more" id="more">${T('더 보기', 'Show more')} · ${limit} / ${rows.length}</button>` : ''}`;
  all('[data-cat]').forEach((a) => a.setAttribute('aria-pressed', a.dataset.cat === category));
}
function caseArticle(x) {
  const o = x.official,
    scope = T(o.bestForKo || [x.when], o.bestForEn),
    msg = T(o.promptKo, o.promptEn);
  const related = cases.filter((a) => a.category === x.category),
    title = tr(x, 'title');
  const details = T(o.guideSectionsKo || [], o.guideSectionsEn || []);
  const resources = o.skills
    .map(
      (s) =>
        `<li>${s.url ? external(s.url, s.name) : esc(s.name)}${T(s.whyKo, s.why) ? `<p>${esc(T(s.whyKo, s.why))}</p>` : ''}</li>`,
    )
    .join('');
  const ar = `${crumb('cases', T('검색 결과로', 'Back to results'))}<div class="eyebrow">${esc(catName(x.category))}　·　${difficulty(o)}</div><h1 class="docTitle">${esc(title)}</h1><p>${esc(tr(x, 'summary'))}</p>
 <h2>${T('이런 때 써 보세요', 'When this helps')}</h2>${list(scope)}
 ${msg ? promptBlock(msg, T('내 상황에 맞게 바꿔 보세요', 'Adapt this to your work')) : `<p class="tip">${T('이 사례는 아래 원문에서 설정 단계를 확인해 주세요.', 'For setup steps, follow the source linked below.')}</p>`}
 ${resources ? `<h2>${T('함께 쓰는 도구', 'Tools to use')}</h2><ul class="skillrows">${resources}</ul>` : ''}
 ${details.length ? `<h2>${T('진행 순서', 'Workflow')}</h2>${list(details)}` : ''}
 <h2>${T('결과를 확인할 때', 'Check the result')}</h2>
 <p>${esc(T(x.output, x.outputEn || 'Check the proposed result against the original sources. Mark missing evidence and decisions that need a person.'))}</p><p class="lessonGoal">${esc(T(x.caution, x.cautionEn || 'Verify access and review changes before sharing, publishing or making an irreversible change.'))}</p>
 ${practiceFor(x)}
 <div class="footnav">${external(x.sourceUrl, T('원문 보기', 'Original use case'))}${btn('cases', T('사례 목록', 'Back to results'))}</div>`;
  return side(
    crumb('cases', T('모든 사례', 'All use cases')) +
      '<h4>' +
      esc(catName(x.category)) +
      '</h4>' +
      related.map((v, j) => row(v.id, pad(j + 1), tr(v, 'title'), v.id === x.id)).join(''),
    T('이 분야의 사례', 'In this topic'),
    ar,
  );
}
const levels = () => T(['입문', '중급', '고급'], ['Easy', 'Intermediate', 'Advanced']);
const jfile = (k) => T('', 'en') + k;
const solved = (j) => read('c101-talk-office-' + j.key) === 'yes';
const jprog = () => jobs().filter(solved).length;
function office() {
  return `<div class="water"><div class="homewrap">${crumb('cases', tabs()[3])}<div class="eyebrow">${officeLabel()}</div><h1 class="docTitle">${T('일하면서 만나는 작은 문제들', 'Practice everyday decisions')}</h1><p>${T('메일 답장부터 발주표까지, 가상의 업무 자료로 연습하고 확인 문제를 풀어 보세요.', 'Use sample data to practice tasks from email replies to restocking. Check each decision with a short question.')}</p><div class="footnav">${dl(jfile('all'), T('예제 자료 받기', 'Download examples'), 'button')}</div>
 <div class="filters"><div class="filtersRow">${[T('전체', 'All'), ...levels()].map((s, i) => `<button data-filter="${i - 1}" aria-pressed="${level === i - 1}">${s}</button>`).join('')}</div><span>${T('확인 문제', 'Quiz')} ${jprog()} / 9</span></div>
 ${levels()
   .map(
     (name, i) =>
       `<section class="group grade${i}" data-group="${i}" ${level === -1 || level === i ? '' : 'hidden'}><div class="groupTop"><h2>${name}</h2></div><div class="cardbox">${jobs()
         .filter((x) => x.level === i)
         .map(
           (x) =>
             `<a class="officeCard" href="#${x.key}"><div class="cardHead"><div class="subject">${x.topic}</div>${x.time}${T('분', ' min')}</div><h3>${x.title}</h3><p>${x.tease}</p><div class="cardEnd"><span>${solved(x) ? '✓' : x.n}</span>${arrow}</div></a>`,
         )
         .join('')}</div></section>`,
   )
   .join('')}</div></div>`;
}
function mini(x) {
  if (x.key === 'stock')
    return `<label for="qty">${T('포장 상자 현재고', 'Boxes in stock')}</label><div class="rangeLine"><input type="range" min="0" max="70" value="23" id="qty"><output id="amount"></output></div>`;
  if (x.key === 'quote')
    return `<label for="due">${T('납품 기한', 'Delivery deadline')}</label><select id="due">${[9, 10, 11, 12].map((v) => `<option value="${v}" ${v === 11 ? 'selected' : ''}>${T('6월 ' + v + '일', 'June ' + v)}</option>`).join('')}</select>`;
  if (x.key === 'notice')
    return `<label for="sms">${T('문자 초안', 'Message draft')}</label><textarea id="sms" rows="3">${T('봄빛서점은 3월 8일 쉬어요. 온라인 주문은 가능하고 매장 픽업은 3월 9일 오전 11시부터 다시 시작해요.', 'Closed Mar 8. Order online. Pickup resumes Mar 9 at 11 am.')}</textarea>`;
  return '';
}
function jobNav(x) {
  return (
    crumb('office', officeLabel()) +
    `<h4>${T('확인 문제', 'Quiz')} · ${jprog()} / 9</h4>` +
    jobs()
      .map((l) => row(l.key, l.n, l.title, l.key === x.key, solved(l) ? '✓' : ''))
      .join('')
  );
}
function job(x) {
  let i = +x.n - 1;
  const add = T(
    {
      mail: ['compose', '요청을 쓰고 보내기 전에 날짜를 확인해요.'],
      sales: ['ledger', '거래 ID를 먼저 비교해요.'],
      attend: ['roster', '수료 명단에서 ID와 시간을 대조해요.'],
      stock: ['formula', '상자 발주량을 선택한 수식 표시줄이에요.'],
    },
    {
      mail: ['compose', 'An example request before sending.'],
      sales: ['ledger', 'Look for the repeated ID.'],
      attend: ['roster', 'Compare IDs with attendance minutes.'],
      stock: ['formula', 'Select the box quantity to check the formula.'],
    },
  )[x.key];
  const h = `${crumb('office', officeLabel())}<div class="eyebrow">${levels()[x.level]} · ${x.topic} · ${x.n}</div><h1 class="docTitle">${x.title}</h1><p>${x.context}</p>
 ${promptBlock(x.full, T('자료와 요청을 함께 복사하세요', 'Copy the request with its data'))}<div class="outlink">${dl(jfile(x.key + '-input'), T('원본 자료 받기', 'Sample data'))}</div>
 ${add ? fig(...add) : ''}<h2>${T('결과를 열어 비교해요.', 'Compare your result')}</h2>${fig(x.key, x.caption || 'The Korean example opened in Codex. Use the checks below to compare your result.')}
 <div class="outlink">${dl(jfile(x.key + '-out'), T('비교용 결과 받기', 'Download checks'))}${lang === 'en' && x.key === 'stock' ? dl('stock-out', 'Workbook (Korean)') : ''}</div>
 ${list(x.checks)}<details><summary>${T('결과가 다를 때', 'If the answer differs')}</summary>${promptBlock(x.fix)}</details>
 ${mini(x) ? `<div class="trybox">${mini(x)}<p id="calced" aria-live="polite"></p></div>` : ''}
 <div class="review"><div class="eyebrow">${T('확인 문제', 'Quick check')}</div><h3>${x.question}</h3><div class="qrow">${x.answers.map((v, j) => `<button class="answer ${solved(x) && x.correct === j ? 'right' : ''}" data-ans="${j}"><span>${j + 1}</span>${esc(v)}</button>`).join('')}</div><p id="reply" role="status">${solved(x) ? x.why : ''}</p><button id="again" class="again">${T('다시 풀기', 'Try again')}</button></div>
 ${x.extend ? `<h3>내 업무에 적용할 때</h3><p>${x.extend}</p>` : ''}<div class="nextLinks">${crumb('office', officeLabel())}${i < 8 ? btn(jobs()[i + 1].key, jobs()[i + 1].title, true) : btn('practice', tabs()[2], true)}</div>`;
  return side(jobNav(x), officeLabel(), h);
}
function miniBind() {
  const f = $('qty') || $('due') || $('sms');
  if (!f) return;
  const calc = () => {
    let v = f.value;
    if ($('amount')) $('amount').textContent = v;
    $('calced').textContent =
      f.id === 'qty'
        ? T('목표 60개, 입고 예정 10개 · 주문량 ', 'Target 60, incoming 10 · Order ') +
          Math.ceil(Math.max(0, 50 - Number(v)) / 10) * 10 +
          T('개', ' units')
        : f.id === 'due'
          ? T(
              ['기한 내 도착 불가', '모래 · 455,000원', '하늘 · 452,000원', '숲 · 450,000원'],
              [
                'No supplier meets the date',
                'Sand · 455,000 won',
                'Sky · 452,000 won',
                'Forest · 450,000 won',
              ],
            )[+v - 9]
          : Array.from(v).length +
            ' / 70 ' +
            (v.includes('\n')
              ? T('한 줄로 적어 보세요.', 'Use one line.')
              : Array.from(v).length > 70
                ? T('더 줄여 주세요.', 'Shorten it.')
                : T('날짜와 시간을 확인하세요.', 'Check the dates.'));
  };
  f.oninput = calc;
  f.onchange = calc;
  calc();
}
function books() {
  return `<div class="water"><div class="homewrap books"><div class="eyebrow">${tabs()[ids.indexOf('book')]} · shwna0329</div><h1 class="docTitle">${T('Codex로 내 업무 맡기기', 'Let Codex Handle My Work')}</h1><p>${T('실습에서 배운 방법을 내 업무에 적용할 때 펼쳐 보세요.', 'A Korean-language companion for applying these lessons at work.')}</p><div class="bookline"><b>${T('무료판', 'Free edition')}</b>${external('https://www.latpeed.com/products/W6f-t', T('무료판 보기', 'View free edition'), 'button')}</div><div class="bookline"><div><b>${T('유료판 · 제7판', 'Paid · Edition 7')}</b><p>${T('2026.12.14 개정', 'Revised December 14, 2026')}</p></div>${external('https://www.latpeed.com/products/Ltt8l', T('유료판 보기', 'View paid edition'), 'button primary')}</div>${btn('practice', T('실습으로 돌아가기', 'Back to practice'))}</div></div>`;
}
const bytes = (s) => Uint8Array.from(atob(s), (v) => v.charCodeAt(0)),
  decode = (s) => new TextDecoder().decode(bytes(s));
function download(k) {
  const [name, s] = files[k];
  let body = bytes(s);
  if (k.endsWith('ex03') && $('phrase') && $('phrase').value.trim()) {
    const msg = JSON.stringify($('phrase').value.trim().slice(0, 36)).replaceAll('<', '\\u003c');
    body = decode(s).replace(/warning="[^"]*"/, () => 'warning=' + msg);
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([body], {
      type:
        {
          zip: 'application/zip',
          html: 'text/html',
          txt: 'text/plain',
          csv: 'text/csv',
          xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        }[name.split('.').pop()] || 'application/octet-stream',
    }),
  );
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 40000);
}
function activeSide() {
  if (!$('toc')) return;
  const active = $('toc').querySelector('.sel');
  if (active) {
    const top = active.getBoundingClientRect().top - $('toc').getBoundingClientRect().top;
    $('toc').scrollTop += Math.max(0, top - $('toc').clientHeight * 0.62);
  }
}
function updateProgress() {
  const bar = $('reading');
  if (!bar) return;
  const span = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform =
    'scaleX(' + (span > 0 && $('reader') ? Math.min(1, Math.max(0, scrollY / span)) : 0) + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
let rendered = '',
  renderId = 0;
function show(k = urlkey()) {
  const id = ++renderId;
  const old = rendered;
  rendered = k;
  const isCase = cases.find((t) => t.id === k || t.aliases?.includes(k)),
    officeItem = jobs().find((t) => t.key === k),
    lab = lessons().find(
      (t) =>
        'lab' + t.n === k ||
        (t.n === '03' && ['timer', 'make', 'try', 'point', 'see', 'finish'].includes(k)),
    );
  const idx = chapters().findIndex(
    (t) => t.k === k || t.anchors.includes(k) || (k === 's19' && t.k === 's20'),
  );
  labNow = null;
  let area = 0,
    html = '',
    title = '';
  if (idx >= 0 && chkey(idx) === tipKey) {
    html = tipPage(idx);
    area = ids.indexOf(tipKey);
  } else if (idx >= 0) {
    html = chapter(idx);
    title = chName(idx);
    area = 1;
  } else if (['changelog', 'changelog-history'].includes(k)) {
    html = historyPage();
    area = 1;
    title = T('변경 기록', 'Update history');
  } else if (k === 'mobile-start-path' || k === 'start-here' || db.overview[lang].anchors.includes(k)) {
    html = overviewPage();
    area = 1;
    title = T('읽는 순서와 용어', 'How to use this guide');
  } else if (['guide', 'toc', 'chapter-jumps', 'home-nav', 'home-nav-search-input'].includes(k)) {
    html = mapPage(true);
    area = 1;
  } else if (k === 'practice') {
    html = mapPage(false);
    area = 2;
  } else if (k === 'coach') {
    html = coach();
    area = 2;
    title = T('실습 도우미', 'Practice coach');
  } else if (lab) {
    html = lesson(lab);
    area = 2;
    title = lab.title;
  } else if (k === 'office') {
    html = office();
    area = 3;
    title = officeLabel();
  } else if (officeItem) {
    html = job(officeItem);
    area = 3;
    title = officeItem.title;
  } else if (k === 'cases' || k === 'use-case-browser') {
    html = caseMenu();
    area = 3;
  } else if (isCase) {
    html = caseArticle(isCase);
    area = 3;
    title = tr(isCase, 'title');
  } else if (k === 'book') {
    html = books();
    area = ids.indexOf('book');
  } else html = starts();
  frame(area, title || tabs()[area]);
  document.body.classList.toggle('studying', !!lab || idx >= 0);
  $('content').innerHTML = html;
  if ($('tipSearch')) bindTips();
  if ($('spot')) spotlight();
  if ($('csearch')) {
    showCases();
    $('csearch').oninput = (e) => {
      search = e.target.value;
      limit = 12;
      showCases();
    };
  }
  if ($('gsearch')) {
    filterGuide();
    $('gsearch').oninput = (e) => {
      gSearch = e.target.value;
      filterGuide();
    };
  }
  if (lab) exercise();
  if (officeItem) miniBind();
  if ($('fold'))
    $('fold').onclick = () => {
      const a = $('toc').classList.toggle('open');
      $('fold').setAttribute('aria-expanded', a);
      if (a) activeSide();
    };
  for (const i of all('[data-src]')) i.src = pictures[i.dataset.src];
  for (const photo of all('main [data-img] img')) {
    const name = photo.closest('[data-img]').dataset.img;
    if (db.sizes?.[name]) {
      const [w, h] = db.sizes[name];
      photo.style.aspectRatio = w + '/' + h;
    }
  }
  let target = all('[data-anchor]').find((e) => e.dataset.anchor === k);
  if (k === 'timer' || k === 'try') target = $('tryit');
  if (target) for (let p = target; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
  window.scrollTo(0, 0);
  activeSide();
  updateProgress();
  if (!target && k === 'cases' && caseReturn && old !== k) {
    target = all('.caserow').find((e) => e.hash === '#' + caseReturn);
    caseReturn = null;
  }
  if (target) {
    const align = () => {
      if (renderId === id)
        target.scrollIntoView({ block: target.matches('.caserow') ? 'center' : 'start' });
    };
    requestAnimationFrame(align);
  }
}
function changeLang(next) {
  if (lang === next) return;
  const original = rendered,
    baseY = $('head').offsetHeight + ($('fold')?.offsetHeight || 0) + 14;
  const sel =
    '.orig-field-tip-card,.source p, .source h3, .source h4, .source pre, .source details, .source figure, .source tr, .labstep, .finishbox, .rehearse, .unit, .caserow, .starter, .group, .opening, #doc>p, .review, .casegrid .caserows, .skillrows, .chapterlinks';
  const anchors = () => all(sel, $('content'));
  const old = anchors(),
    index = old.findIndex(
      (a) =>
        a.offsetHeight &&
        a.getBoundingClientRect().bottom > baseY &&
        a.getBoundingClientRect().top < innerHeight,
    );
  const open = all('main details').map((t) => t.open),
    r = index >= 0 ? old[index].getBoundingClientRect() : null,
    scroll = scrollY;
  const tipTerm = $('tipSearch')?.value;
  const note = $('sms')?.value,
    dirty = $('sms') && note !== $('sms').defaultValue;
  const option = $('period')?.selectedIndex,
    clock = $('at')?.value,
    range = $('qty') || $('due'),
    width = range?.value,
    version = document.querySelector('[data-version][aria-pressed="true"]')?.dataset.version,
    paused = $('pause')?.getAttribute('aria-pressed'),
    picked = all('.answer').find((a) => a.matches('.wrong,.right'))?.dataset.ans;
  lang = next;
  save('codex101_lang', lang);
  show(original);
  all('main details').forEach((d, j) => (d.open = !!open[j]));
  if ($('period')) {
    $('period').selectedIndex = option;
    $('at').value = clock;
    $('period').onchange();
  }
  if (tipTerm && $('tipSearch')) {
    $('tipSearch').value = tipTerm;
    $('tipSearch').oninput();
  }
  if (dirty && $('sms')) {
    $('sms').value = note;
    $('sms').oninput();
  }
  if (range) {
    const c = $(range.id);
    c.value = width;
    c.oninput();
  }
  if (version !== undefined) document.querySelector('[data-version="' + version + '"]')?.click();
  if (paused === 'true') $('pause').click();
  if (picked !== undefined) document.querySelector('[data-ans="' + picked + '"]')?.click();
  const target = anchors()[index],
    id = renderId;
  function move() {
    if (renderId !== id) return;
    if (scroll < 25) {
      scrollTo(0, scroll);
      return;
    }
    if (target && target.offsetHeight && r) {
      const y = target.getBoundingClientRect();
      const d = r.top < baseY ? ((r.top - baseY) / Math.max(1, r.height)) * y.height + baseY : r.top;
      window.scrollBy(0, y.top - d);
    } else scrollTo(0, scroll);
  }
  move();
  requestAnimationFrame(move);
  Promise.all(all('main img').map((i) => i.decode().catch(() => {}))).then(move);
}
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[href^="#"]'),
    b = e.target.closest('button');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    if (a.matches('.caserow')) caseReturn = a.hash.slice(1);
    if (a.hash !== location.hash) history.pushState(null, '', a.hash);
    show();
    $('content').focus({ preventScroll: true });
    return;
  }
  if (!b) return;
  const d = b.dataset;
  if (d.lang) {
    changeLang(d.lang);
    return;
  }
  if (b.id === 'hideNotice') {
    save(bookKey, '1');
    noticeOff = true;
    $('announcement').replaceChildren();
    return;
  }
  if (b.id === 'theme') {
    dark = !dark;
    theme();
    save('codex101_theme', dark ? 'dark' : 'light');
    save('c101-talk-theme', dark ? 'dark' : 'light');
    return;
  }
  if (d.get) {
    download(d.get);
    return;
  }
  if (d.img) {
    $('overflow').classList.remove('wide');
    $('large').src = pictures[d.img];
    $('large').alt = $('plabel').textContent =
      b.querySelector('img').alt || T('화면 보기', 'View screen');
    $('zoom').textContent = T('더 크게', 'Zoom in');
    $('dismiss').textContent = T('닫기', 'Close');
    $('viewer').showModal();
    return;
  }
  if (b.id === 'dismiss') $('viewer').close();
  if (b.id === 'zoom')
    b.textContent = $('overflow').classList.toggle('wide') ? T('맞춤', 'Fit') : T('더 크게', 'Zoom in');
  if (b.classList.contains('clip')) {
    const target = b.closest('.panel,.prebox').querySelector('.request,pre'),
      tid = b.querySelector('span') || b;
    try {
      await navigator.clipboard.writeText(target.textContent);
      tid.textContent = T('복사했어요', 'Copied');
      setTimeout(() => (tid.textContent = T('복사', 'Copy')), 1600);
    } catch {
      const r = document.createRange();
      r.selectNodeContents(target);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      tid.textContent = T('선택한 문장 복사', 'Copy selection');
    }
    return;
  }
  if ('spot' in d) {
    spot = +d.spot;
    spotlight();
    return;
  }
  if ('jump' in d) {
    if ($('gsearch') && gSearch) {
      $('gsearch').value = '';
      gSearch = '';
      filterGuide();
    }
    $('u' + d.jump).scrollIntoView();
    return;
  }
  if ('coach' in d) {
    $('coachbox').innerHTML = promptBlock(launch() + ' ' + coachopts()[+d.coach]);
    all('[data-coach]').forEach((a) => a.setAttribute('aria-pressed', a === b));
  }
  if ('state' in d && labNow) {
    save('c101-talk-lab4-' + labNow.n, d.state);
    $('finish').innerHTML = finish(labNow);
    $('toc').innerHTML = lnav(+labNow.n);
    activeSide();
    $('finish')
      .querySelector('[data-state="' + (d.state || 'done') + '"]')
      .focus({ preventScroll: true });
  }
  if ('cat' in d || 'reset' in d) {
    category = d.cat || 'all';
    if ('reset' in d) search = $('csearch').value = '';
    limit = 12;
    showCases();
    if ($('caseResults').getBoundingClientRect().top < 70) $('caseResults').scrollIntoView();
  }
  if (b.id === 'more') {
    limit += 12;
    showCases();
  }
  if ('filter' in d) {
    level = +d.filter;
    all('[data-group]').forEach((a) => (a.hidden = level !== -1 && +a.dataset.group !== level));
    all('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  }
  if ('ans' in d || b.id === 'again') {
    const j = jobs().find((v) => v.key === rendered);
    all('.answer').forEach((a) => a.classList.remove('right', 'wrong'));
    $('reply').textContent = '';
    if (b.id === 'again') {
      save('c101-talk-office-' + j.key, '');
      $('toc').innerHTML = jobNav(j);
      return;
    }
    const ok = +d.ans === j.correct;
    b.classList.add(ok ? 'right' : 'wrong');
    $('reply').textContent =
      (ok ? T('맞았어요. ', 'Correct. ') : T('다시 생각해 보세요. ', 'Try again. ')) + j.why;
    if (ok) {
      save('c101-talk-office-' + j.key, 'yes');
      $('toc').innerHTML = jobNav(j);
    }
  }
});
$('viewer').onclick = (e) => {
  if (e.target === $('viewer')) $('viewer').close();
};
window.addEventListener('hashchange', () => show());
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
show();
