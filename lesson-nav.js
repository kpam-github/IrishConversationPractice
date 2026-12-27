/* Shared lesson navigation for GitHub Pages and Lumi HTML exports.
   Place this file next to index.html and lessons.json.
   From a lesson directly in lessons/, include:
   <script src="../lesson-nav.js" defer></script>
*/
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || !script.src) return;
  const root = new URL('./', script.src);
  function lessonURL(path) {
    if (typeof path !== 'string' || !path.trim()) return null;
    try {
      const url = new URL(path, root);
      return url.origin === root.origin && url.pathname.startsWith(root.pathname) ? url : null;
    } catch { return null; }
  }
  function samePath(a, b) {
    try { return decodeURIComponent(a) === decodeURIComponent(b); }
    catch { return a === b; }
  }
  function initialise() {
    if (document.getElementById('shared-lesson-navigation')) return;
    const nav = document.createElement('nav');
    nav.id = 'shared-lesson-navigation';
    nav.setAttribute('aria-label', 'Lesson navigation');
    nav.style.cssText = 'box-sizing:border-box;max-width:720px;width:calc(100% - 24px);margin:18px auto;padding:13px;background:white;border:1px solid #dce3ee;border-radius:12px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;font:16px system-ui,Segoe UI,sans-serif;position:relative;';
    function link(label, url, title) {
      const a = document.createElement('a');
      a.textContent = label;
      a.href = url.href;
      if (title) a.title = title;
      a.style.cssText = 'display:inline-block;text-decoration:none;color:#234fbb;border:1px solid #9cafd0;border-radius:8px;padding:9px 12px;background:#fff;line-height:1.4;';
      return a;
    }
    const home = link('\u2302 All lessons', new URL('index.html', root));
    nav.append(home);
    document.body.prepend(nav);
    // The All lessons link remains available when the catalogue cannot load.
    fetch(new URL('lessons.json', root), { cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error('Catalogue unavailable');
        return response.json();
      })
      .then(data => {
        if (!Array.isArray(data.lessons)) return;
        const lessons = data.lessons.map(l => ({ title: l?.title, url: lessonURL(l?.path) })).filter(l => l.url);
        const current = lessons.findIndex(l => samePath(l.url.pathname, location.pathname));
        if (current < 0) return;
        if (current > 0) {
          const prev = lessons[current - 1];
          nav.insertBefore(link('\u2190 Previous lesson', prev.url, prev.title), home);
        }
        if (current < lessons.length - 1) {
          const next = lessons[current + 1];
          nav.append(link('Next lesson \u2192', next.url, next.title));
        }
      })
      .catch(() => {});
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialise, { once: true });
  } else initialise();
})();
