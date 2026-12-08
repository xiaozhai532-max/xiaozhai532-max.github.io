import { site, rooms, profile, experience, projects, creativeWorks, photography, dance, shortDramaClips, socialLinks } from './portfolio-data.mjs?v=20261208-3';
import { supplemental } from './supplemental-content.mjs?v=20261208-3';

const view = document.querySelector('#portfolio-view');
const islandHome = document.querySelector('#island-home');
const curtain = document.querySelector('#room-curtain');
const mediaDialog = document.querySelector('#media-viewer');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const roomById = new Map(rooms.map((room) => [room.id, room]));
const mediaItems = new Map();
let mediaCount = 0;

const shapes = {
  house: '<path d="m2 11 10-8 10 8M5 10v11h14V10M10 21v-6h4v6M8 12h2m4 0h2"/>',
  mill: '<path d="m9 11-1.5 9h9L15 11M12 11 4.5 4m7.5 7 7.5-7m-7.5 7 7.5 7m-7.5-7-7.5 7M4 7l3-3m10 0 3 3M4 15l3 3m10 0 3-3"/>',
  river: '<path d="M15 3C4 4 20 8 10 11 0 14 12 16 5 22M19 3c-9 2 8 6-4 10-9 3 3 6-2 9M3 7h3m13 10h2"/>',
  tree: '<path d="M12 21v-7m-5 3 5 2 4-3M7 15a5 5 0 1 1-.6-9.9 6 6 0 0 1 11.1.4A4.8 4.8 0 1 1 19 15z"/>',
  leaf: '<path d="M5 20c.9-6 6-11 14-15M6 17C2 11 8 5 20 4c-1 10-6 15-13 14m4-6V8m2 1h4"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 7 2-3h4l2 3m2 3h1"/><circle cx="12" cy="13.5" r="3.5"/>',
  dance: '<circle cx="15" cy="4" r="2"/><path d="m4 9 5 2 4-3 3 3 5 1M13 8l-2 6-5 3-2 4m7-7 5 4 4 2"/>',
  book: '<path d="M12 7c-4-4-8-3-9-2v13c3-1 6-1 9 2 3-3 6-3 9-2V5c-1-1-5-2-9 2v13M6 8c1-.3 2 0 4 1m4 0c1-1 3-1.3 4-1"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  external: '<path d="M8 16 19 5m-7 0h7v7M18 14v5H5V6h5"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3zM6 5v14m12-14v14"/>',
  document: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m4 17 5-4 3 2 4-5 5 7"/>',
  link: '<path d="M10 13a3 3 0 0 0 4 0l3-3a3 3 0 0 0-4-4l-1 1m2 4a3 3 0 0 0-4 0l-3 3a3 3 0 0 0 4 4l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};

const svg = (name, css = '') => `<svg class="${css}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name] || shapes.leaf}</svg>`;
const escape = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const entryLink = (href, title, classes = '', icon = 'arrow') =>
  `<a class="${classes}" href="${escape(href)}" data-route>${icon === 'back' ? svg(icon) : ''}<span>${escape(title)}</span>${icon !== 'back' ? svg(icon) : ''}</a>`;

function safeUrl(input) {
  if (!input) return '';
  try {
    const url = new URL(input, location.origin);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function externalLink(href, label, classes = 'text-link') {
  return `<a class="${classes}" href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(label)}${svg('external')}</a>`;
}

function sectionHeading(label, description = '') {
  return `<div class="section-heading"><h2>${escape(label)}</h2>${description ? `<p>${escape(description)}</p>` : ''}</div>`;
}

function roomHero(room, project) {
  const title = project?.title || room.title;
  const intro = project?.summary || room.description;
  return `<section class="room-hero">
    <div class="room-art" aria-hidden="true"></div>
    <div class="room-hero-paper">
      <div class="room-hero-copy">
        ${project ? entryLink('/projects/', '返回项目档案', 'crumb', 'back') : ''}
        <p class="room-english">${escape(room.english)}</p>
        <h1 id="page-heading" tabindex="-1">${svg(room.icon)}<span>${escape(title)}</span></h1>
        ${project ? `<p class="project-topic">${escape(project.topic)}</p>` : ''}
        <p class="hero-intro">${escape(intro)}</p>
        ${['global', 'creative'].includes(room.id) ? `<div class="hero-media-links">
          ${room.id === 'creative' ? `<a class="text-link hero-video-link" href="#dance">${svg('film')}观看舞社排练视频</a>` : ''}
          <a class="text-link hero-video-link" href="#short-drama-clips">${svg('film')}观看短剧片段</a>
        </div>` : ''}
        ${project ? `<dl class="project-hero-facts"><div><dt>时间</dt><dd>${escape(project.dates)}</dd></div><div><dt>身份</dt><dd>${escape(project.role)}</dd></div><div><dt>成果</dt><dd>${escape(project.result)}</dd></div></dl>` : ''}
      </div>
    </div>
    <svg class="room-hem" viewBox="0 0 1440 50" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 22Q115 57 235 23T490 22T750 24T1010 22T1250 23T1440 12V50H0Z" fill="#f5f0e4"/>
      <path d="M0 22Q115 57 235 23T490 22T750 24T1010 22T1250 23T1440 12" stroke="currentColor" stroke-width="2.2" stroke-dasharray="5 7"/>
    </svg>
  </section>`;
}

function masthead(active) {
  return `<header class="folio-header">
    <a class="folio-brand" data-route href="/" aria-label="My Little Island，返回小岛">
      ${svg('leaf')}<span><b>${escape(site.title)}</b><small>${escape(site.chineseTitle)}</small></span>
    </a>
    <nav class="folio-nav" aria-label="作品集页面">
      ${rooms.map((room) => `<a href="/${room.id}/" data-route ${active === room.id ? 'aria-current="page"' : ''}>${escape(room.title)}</a>`).join('')}
    </nav>
    ${entryLink('/', '返回小岛', 'back-island', 'back')}
  </header>`;
}

const mediaIcons = { image: 'image', video: 'film', youtube: 'film', pdf: 'document', link: 'link' };
const mediaActions = { image: '放大查看', video: '播放视频', youtube: '播放视频', pdf: '预览 PDF', link: '在新标签打开' };

function mediaCard(item) {
  const src = safeUrl(item.src);
  if (!src) return '';
  const thumb = safeUrl(item.thumb || (item.kind === 'image' ? item.src : ''));
  const icon = mediaIcons[item.kind] || 'document';
  const body = `<div class="media-visual ${thumb ? 'has-image' : ''}"${item.fit ? ` data-fit="${escape(item.fit)}"` : ''}>${thumb
    ? `<img src="${escape(thumb)}" alt="${escape(item.alt ?? (item.kind === 'image' ? item.title : ''))}" loading="lazy" decoding="async">`
    : svg(icon)}</div>
    <div class="media-caption"><strong>${escape(item.title)}</strong><small>${escape(mediaActions[item.kind])}</small>
      ${item.caption ? `<p>${escape(item.caption)}</p>` : ''}
    </div>`;
  if (item.kind === 'link') {
    return `<a class="media-card" href="${escape(src)}" target="_blank" rel="noopener noreferrer">${body}</a>`;
  }
  const id = String(++mediaCount);
  mediaItems.set(id, { ...item, src });
  return `<button class="media-card" type="button" data-media="${id}">${body}</button>`;
}

function gallery(items, classes = '') {
  const cards = items.map(mediaCard).join('');
  return cards ? `<div class="media-grid ${classes}">${cards}</div>` : '';
}

function interestBlock(item, limit = item.media.length) {
  const isDance = item === dance || item.icon === 'dance';
  return `<article class="interest-entry">
    <div class="interest-heading">${svg(item.icon)}<div><h3>${escape(item.title)}</h3><span>${escape(item.english)}</span></div></div>
    <p>${escape(item.summary)}</p>
    ${gallery(item.media.slice(0, limit), 'small-gallery')}
    ${item.link ? entryLink(item.link.href, item.link.title, 'text-link') : ''}
    ${isDance ? '<a class="text-link" href="#wechat">舞蹈账号入口' + svg('arrow') + '</a>' : ''}
  </article>`;
}

function aboutPage() {
  const facts = [
    ['昵称', profile.alias], ['学校', profile.school], ['专业', profile.major],
    ['学历', profile.degree], ['GPA', profile.gpa], ['英语能力', profile.english], ['实习安排', profile.availability]
  ];
  return `<div class="content-wrap">
    <section class="page-section about-intro">
      <article>
        ${sectionHeading('关于我')}
        <div class="prose introduction">${profile.introduction.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}</div>
        ${gallery(profile.media)}
      </article>
      <aside class="paper-note profile-note" aria-label="基本资料">
        ${svg('leaf', 'note-leaf')}
        <h3>${escape(profile.name)}</h3>
        <dl class="profile-facts">${facts.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
      </aside>
    </section>
    <section class="page-section" id="campus">
      ${sectionHeading('校园经历')}
      <div class="campus-grid">
        ${experience.campus.map((item) => `<article class="paper-note">
          <h3>${escape(item.title)}</h3><p>${escape(item.body)}</p>
          ${item.media ? gallery(item.media, 'small-gallery') : ''}
          ${item.link ? entryLink(item.link.href, item.link.title, 'text-link') : ''}
        </article>`).join('')}
      </div>
    </section>
    <section class="page-section">
      ${sectionHeading('在学习和工作之外')}
      <div class="interest-grid">${[photography, dance, creativeWorks.storytelling].map((item) => interestBlock(item, 2)).join('')}</div>
    </section>
  </div>`;
}

function languagePanel(language) {
  const { caseFields } = experience.internship;
  if (!language.cases.length) {
    return `<div class="paper-note">
      <h3>${escape(language.market)}</h3><p>${escape(language.summary)}</p>
    </div>`;
  }
  return language.cases.map((entry) => `<article class="paper-note language-case">
    <h3>${escape(entry.title)}</h3>
    <dl>${caseFields.slice(1).filter(([key]) => entry[key]).map(([key, label]) =>
      `<div><dt>${escape(label)}</dt><dd>${escape(entry[key])}</dd></div>`).join('')}</dl>
    ${gallery(entry.media || [])}
  </article>`).join('');
}

function globalPage() {
  const { employer, role, dates, metrics, duties, languages, visuals, research, facebook } = experience.internship;
  const fb = supplemental.facebookWorkflow;
  const activeLanguage = languages.find((language) => language.cases.length) || languages[0];
  return `<div class="content-wrap">
    <section class="page-section">
      <div class="experience-heading"><div><h2>${escape(employer)}</h2><p>${escape(role)}</p></div><time>${escape(dates)}</time></div>
      <div class="metrics" aria-label="运营成果">
        ${metrics.map(({ value, label, detail }) => `<div class="metric"><strong>${escape(value)}</strong><span>${escape(label)}</span><small>${escape(detail)}</small></div>`).join('')}
      </div>
    </section>
    <section class="page-section" id="short-drama-clips">
      ${sectionHeading('AI 短剧片段')}
      ${gallery(shortDramaClips, 'short-drama-clips')}
    </section>
    <section class="page-section">
      ${sectionHeading('四语种作品档案', '按语言查看频道运营经历和短剧营销封面。')}
      <div class="language-tabs" role="tablist" aria-label="作品语言">
        ${languages.map((language) => `<button id="language-${language.code}" type="button" role="tab" aria-selected="${language === activeLanguage}" aria-controls="language-panel" tabindex="${language === activeLanguage ? 0 : -1}" data-language="${language.code}">${escape(language.label)}</button>`).join('')}
      </div>
      <div id="language-panel" class="language-panel" role="tabpanel" aria-labelledby="language-${activeLanguage.code}" tabindex="0">${languagePanel(activeLanguage)}</div>
    </section>
    <section class="page-section">
      ${sectionHeading(research.title, research.subject)}
      <div class="paper-note language-case"><dl>${research.observations.map(([title, body]) =>
        `<div><dt>${escape(title)}</dt><dd>${escape(body)}</dd></div>`).join('')}</dl></div>
    </section>
    <section class="page-section responsibility-section">
      ${sectionHeading('实习工作')}
      <ol class="duties-list">${duties.map(({ title, body }) => `<li><h3>${escape(title)}</h3><p>${escape(body)}</p></li>`).join('')}</ol>
      ${gallery(visuals)}
    </section>
    <section class="page-section facebook-section">
      ${sectionHeading(facebook.title, facebook.body)}
      <div class="text-archive">
        <h3>项目执行记录</h3>
        ${fb.sections.map(([heading, body]) => `<article><h4>${escape(heading)}</h4><p>${escape(body)}</p></article>`).join('')}
        <h3>日常发布检查清单</h3>
        <ul>${fb.checklist.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
      </div>
      ${gallery(facebook.media)}
    </section>
  </div>`;
}

function projectsPage() {
  return `<div class="content-wrap">
    <section class="page-section">
      ${sectionHeading('项目档案', '三个项目均由我担任队长或负责人。')}
      <div class="project-list">
        ${projects.map((project) => `<a class="project-row" href="/projects/${escape(project.id)}/" data-route data-accent="${escape(project.accent)}">
          <span class="project-stamp">${svg('document')}</span>
          <div><p class="project-meta">${escape(project.dates)} <span>·</span> ${escape(project.role)}</p>
            <h3>${escape(project.title)}</h3><p class="project-row-summary">${escape(project.summary)}</p>
          </div><span class="project-result">${escape(project.result)}</span>${svg('arrow', 'row-arrow')}
        </a>`).join('')}
      </div>
    </section>
  </div>`;
}

function projectPage(project) {
  return `<div class="content-wrap">
    <div class="page-section project-detail">
      <aside class="project-outline" aria-label="项目内容目录">
        <h2>档案目录</h2><ol>${project.sections.map(([heading], index) => `<li><a href="#part-${index + 1}">${escape(heading)}</a></li>`).join('')}</ol>
        <a class="text-link" href="#project-media">作品与证明${svg('arrow')}</a>
      </aside>
      <div class="project-reading">${project.sections.map(([heading, body], index) => `
        <section id="part-${index + 1}"><h2>${escape(heading)}</h2><p>${escape(body)}</p></section>`).join('')}
      </div>
    </div>
    <section class="page-section" id="project-media">
      ${sectionHeading('作品与证明')}
      ${gallery(project.media)}
    </section>
    <section class="page-section other-projects">
      ${sectionHeading('继续探索项目')}
      <div>${projects.filter((item) => item.id !== project.id).map((item) =>
        entryLink('/projects/' + item.id + '/', item.title, 'text-link')).join('')}</div>
    </section>
  </div>`;
}

function creativePage() {
  const { original, drama, island, learning } = creativeWorks;
  const originalGallery = gallery(original.media, 'original-media');
  const extra = supplemental.shortDrama;
  const story = supplemental.weatherStory;
  return `<div class="content-wrap">
    <section class="page-section" id="dance">
      ${sectionHeading(dance.title, dance.summary)}
      ${gallery(dance.media)}
      <div class="text-archive dance-notes"><article><h3>${escape(supplemental.danceRecord.title)}</h3><p>${escape(supplemental.danceRecord.summary)}</p></article></div>
      <a class="text-link gallery-link" href="#wechat">舞蹈账号入口${svg('arrow')}</a>
    </section>
    <section class="page-section" id="original-work">
      <div class="original-feature${originalGallery ? ' has-media' : ''}">
        <div>
          <p class="story-genre">${escape(original.genre)}</p>
          ${sectionHeading(original.title)}
          <div class="text-archive">
            <h3>${escape(story.title)}</h3><p>${escape(story.summary)}</p>
            ${story.notes.map(([heading, body]) => `<article><h4>${escape(heading)}</h4><p>${escape(body)}</p></article>`).join('')}
          </div>
        </div>
        ${originalGallery}
      </div>
    </section>
    <section class="page-section" id="short-drama-clips">
      ${sectionHeading('AI 短剧视觉作品', drama.intro)}
      ${gallery(shortDramaClips, 'short-drama-clips')}
      <ul class="field-tags drama-disciplines">${drama.discipline.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
      <div class="text-archive drama-text-list">${extra.works.map((work) => {
        const entry = drama.works.find((item) => item.title === work.title);
        return `<article>
          <h3>${escape(work.title)}</h3>
          <p class="project-meta">${escape(work.market)} · ${escape(work.genre)}</p>
          <p>${escape(work.contribution)}</p>
          <p>${escape(work.skills)}</p>
          ${entry?.roles.length ? `<p>${escape(entry.roles.join('、'))}</p>` : ''}
          ${gallery(entry?.media || [])}
        </article>`;
      }).join('')}</div>
    </section>
    <section class="page-section">
      <div class="island-case paper-note">
        ${svg('tree', 'island-case-illustration')}
        <div><p class="story-genre">AI 创意开发</p><h2>${escape(island.title)}</h2><p>${escape(island.summary)}</p>
          <dl>${island.steps.map(([title, description]) => `<div><dt>${escape(title)}</dt><dd>${escape(description)}</dd></div>`).join('')}</dl>
          ${entryLink('/', '回到 3D 小岛', 'text-link')}
        </div>
      </div>
    </section>
    <section class="page-section">
      ${sectionHeading(photography.title, photography.summary)}
      ${gallery(photography.media)}
    </section>
    <section class="page-section">
      ${sectionHeading(learning.title, learning.summary)}
      ${gallery(learning.media)}
    </section>
  </div>`;
}

function findMe() {
  const { rednote, douyin, wechat } = socialLinks;
  const qrUrl = safeUrl(wechat.qr.src);
  const qrKey = qrUrl ? String(++mediaCount) : '';
  if (qrKey) mediaItems.set(qrKey, { ...wechat.qr, src: qrUrl, qr: true });
  return `<footer class="find-me" id="find-me">
    <div class="find-inner">
      <div class="find-title">${svg('leaf')}<div><h2>Find Me</h2><p>在小岛之外找到我</p></div></div>
      <div class="social-grid">
        <article class="social-channel">
          <h3>${escape(rednote.label)}</h3><p>${escape(rednote.summary)}</p>
          <ul>${rednote.metrics.map((metric) => `<li>${escape(metric)}</li>`).join('')}</ul>
          ${externalLink(safeUrl(rednote.href), '打开小红书主页')}
        </article>
        <article class="social-channel">
          <h3>${escape(douyin.label)}</h3>
          <p class="social-handle" id="douyin-handle">${escape(douyin.handle)}</p>
          <button class="copy-button" type="button" data-copy-douyin>${svg('copy')}<span>复制抖音号</span></button>
          <p class="copy-status" role="status" aria-live="polite"></p>
        </article>
        <article class="social-channel" id="wechat">
          <h3>${escape(wechat.label)}</h3><p>${escape(wechat.name)} <span class="account-note">${escape(wechat.description)}</span></p>
          ${qrKey ? `<button class="qr-button" type="button" data-media="${qrKey}">
              <img src="${escape(qrUrl)}" alt="${escape(wechat.qr.title)}" loading="lazy"><span>放大二维码</span></button>`
            : ''}
        </article>
      </div>
      <div class="folio-footer-line"><span>${escape(site.title)} · ${escape(site.chineseTitle)}</span>
        ${entryLink('/', '返回小岛', 'text-link', 'back')}
      </div>
    </div>
  </footer>`;
}

function readRoute(path) {
  const parts = path.split('/').filter(Boolean);
  if (parts.at(-1) === 'index.html') parts.pop();
  if (!parts.length) return { room: null };
  if (parts.length === 1 && roomById.has(parts[0])) return { room: roomById.get(parts[0]) };
  if (parts.length === 2 && parts[0] === 'projects') {
    const project = projects.find((item) => item.id === parts[1]);
    if (project) return { room: roomById.get('projects'), project };
  }
  return { room: null, missing: true };
}

const pageRenderers = { about: aboutPage, global: globalPage, projects: projectsPage, creative: creativePage };
let activeRoute = readRoute(location.pathname);
let scene = null;
let sceneLoad = null;
let navigation = 0;
let pending = false;
let curtainTimer;

function startIsland() {
  sceneLoad ||= import('./island.mjs')
    .then(({ launchIsland }) => launchIsland((id) => navigate('/' + id + '/')))
    .then((instance) => {
      scene = instance;
      if (scene) scene.setVisible(!activeRoute.room && !activeRoute.missing);
    })
    .catch(() => {
      islandHome.dataset.scene = 'unavailable';
      document.querySelector('#loader').textContent = '可以从空间导航进入作品集。';
    });
}

function makeIslandNav() {
  document.querySelector('#island-index').innerHTML = rooms.map((room) =>
    `<a href="/${room.id}/" data-route data-room="${room.id}">${svg(room.icon)}<span>${escape(room.title)}</span></a>`).join('');
  document.querySelector('#island-pins').innerHTML = rooms.map((room) =>
    `<a class="island-pin" href="/${room.id}/" data-route data-room="${room.id}" aria-label="${escape(room.object + '，' + room.title + '，' + room.english)}" hidden>
      <span class="pin-point">${svg(room.icon)}</span>
      <template class="pin-caption"><strong>${escape(room.title)}</strong><small>${escape(room.english)}</small><span>${escape(room.hint)}</span></template>
    </a>`).join('');
}

function resetCurtain() {
  clearTimeout(curtainTimer);
  curtain.classList.remove('is-lit');
  islandHome.classList.remove('is-entering');
}

function renderRoute(route, { scroll = 0, focus = false } = {}) {
  activeRoute = route;
  if (mediaDialog.open) mediaDialog.close();
  mediaItems.clear();
  const isHome = !route.room && !route.missing;
  document.documentElement.dataset.view = isHome ? 'island' : 'portfolio';
  islandHome.inert = !isHome;
  view.hidden = isHome;
  if (scene) scene.setVisible(isHome);
  if (isHome) {
    document.title = site.title + ' · ' + site.chineseTitle;
    view.replaceChildren();
    startIsland();
    window.scrollTo(0, 0);
    if (focus) islandHome.querySelector('h1').focus({ preventScroll: true });
    return;
  }

  const { room, project, missing } = route;
  document.title = (project?.title || room?.title || '未找到页面') + ' · ' + site.title;
  if (missing) {
    view.innerHTML = masthead(null) + '<main class="content-wrap page-section not-found"><h1 id="page-heading" tabindex="-1">这页档案暂时找不到</h1>'
      + entryLink('/', '返回小岛', 'back-island', 'back') + '</main>' + findMe();
  } else {
    view.innerHTML = `${masthead(room.id)}<main class="folio-room" data-room="${room.id}" id="main-content">
      ${roomHero(room, project)}
      ${project ? projectPage(project) : pageRenderers[room.id]()}
    </main>${findMe()}`;
  }
  window.scrollTo(0, scroll);
  if (location.hash) {
    let anchor = '';
    try { anchor = decodeURIComponent(location.hash.slice(1)); } catch {}
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }
  if (focus) document.querySelector('#page-heading')?.focus({ preventScroll: true });
}

async function navigate(path) {
  if (pending || new URL(path, location.origin).pathname === location.pathname) return;
  const route = readRoute(new URL(path, location.origin).pathname);
  const serial = ++navigation;
  const fromIsland = !activeRoute.room && !activeRoute.missing;
  history.replaceState({ ...history.state, scroll: window.scrollY }, '');
  if (fromIsland && route.room && scene && !motion.matches) {
    pending = true;
    islandHome.classList.add('is-entering');
    curtainTimer = setTimeout(() => curtain.classList.add('is-lit'), 380);
    await scene.focusRoom(route.room.id);
    if (serial !== navigation) return;
  }
  history.pushState({ scroll: 0 }, '', path);
  renderRoute(route, { focus: true });
  resetCurtain();
  pending = false;
}

function showLanguage(code, focus) {
  const language = experience.internship.languages.find((item) => item.code === code);
  const panel = document.querySelector('#language-panel');
  if (!language || !panel) return;
  for (const button of view.querySelectorAll('[data-language]')) {
    const active = button.dataset.language === code;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    if (active && focus) button.focus();
  }
  panel.setAttribute('aria-labelledby', 'language-' + code);
  panel.innerHTML = languagePanel(language);
}

function youtubeEmbed(src) {
  const url = new URL(src);
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  let code;
  if (host === 'youtu.be') code = url.pathname.split('/')[1];
  if (['youtube.com', 'youtube-nocookie.com', 'm.youtube.com'].includes(host)) {
    code = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
  }
  return code && /^[\w-]{11}$/.test(code) ? 'https://www.youtube-nocookie.com/embed/' + code : '';
}

function openMedia(id) {
  const item = mediaItems.get(id);
  if (!item) return;
  const title = escape(item.title);
  const src = escape(item.src);
  let body = '';
  if (item.kind === 'image') {
    body = `<img class="viewer-image ${item.qr ? 'viewer-qr' : ''}" src="${src}" alt="${escape(item.alt || item.title)}">`;
  } else if (item.kind === 'video') {
    const poster = safeUrl(item.thumb);
    body = `<video controls playsinline preload="metadata" src="${src}"${poster ? ` poster="${escape(poster)}"` : ''}></video>`;
  } else if (item.kind === 'youtube') {
    const embed = youtubeEmbed(item.src);
    body = embed ? `<iframe class="viewer-video" title="${title}" src="${embed}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>` : '';
  } else if (item.kind === 'pdf') {
    body = `<iframe class="viewer-pdf" title="${title}" src="${src}"></iframe>`;
  }
  mediaDialog.innerHTML = `<div class="viewer-header"><h2 id="viewer-title">${title}</h2>
    <button type="button" aria-label="关闭预览" data-close-media>${svg('close')}</button></div>
    <div class="viewer-body">${body}</div>
    ${item.kind === 'pdf' || item.kind === 'youtube' || item.kind === 'video'
       ? `<div class="viewer-link">${externalLink(item.src, item.kind === 'pdf' ? '在新标签打开 PDF' : '在新标签打开视频')}</div>` : ''}
    ${item.caption ? `<p class="viewer-caption">${escape(item.caption)}</p>` : ''}`;
  mediaDialog.setAttribute('aria-labelledby', 'viewer-title');
  mediaDialog.showModal();
}

async function copyDouyin(button) {
  const status = button.parentElement.querySelector('.copy-status');
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(socialLinks.douyin.handle);
    status.textContent = '抖音号已复制';
  } catch {
    const handle = document.querySelector('#douyin-handle');
    const range = document.createRange();
    range.selectNodeContents(handle);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
    status.textContent = '已选中账号，可长按或按 Ctrl+C 复制';
  }
}

document.addEventListener('click', (event) => {
  if (event.target.closest('[data-close-media]') || event.target === mediaDialog) {
    mediaDialog.close();
    return;
  }
  const link = event.target.closest('a[data-route]');
  if (link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    navigate(link.getAttribute('href'));
    return;
  }
  const language = event.target.closest('[data-language]');
  if (language) showLanguage(language.dataset.language, false);
  const medium = event.target.closest('[data-media]');
  if (medium) openMedia(medium.dataset.media);
  const copy = event.target.closest('[data-copy-douyin]');
  if (copy) copyDouyin(copy);
});
mediaDialog.addEventListener('close', () => {
  mediaDialog.querySelector('video')?.pause();
  mediaDialog.replaceChildren();
});
view.addEventListener('keydown', (event) => {
  const current = event.target.closest('[data-language]');
  if (!current || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const buttons = [...view.querySelectorAll('[data-language]')];
  const index = buttons.indexOf(current);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
    (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  showLanguage(buttons[next].dataset.language, true);
});
window.addEventListener('popstate', (event) => {
  navigation++;
  pending = false;
  resetCurtain();
  const route = readRoute(location.pathname);
  if (route.room === activeRoute.room && route.project === activeRoute.project && route.missing === activeRoute.missing) return;
  renderRoute(route, { scroll: event.state?.scroll || 0, focus: true });
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
islandHome.querySelector('h1').tabIndex = -1;
makeIslandNav();
renderRoute(activeRoute);
