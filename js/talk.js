/* ============================================================
   reveal.js configuration for the talk template
   - 1-D (linear) navigation over a section-stack structure
   - Beamer-style headline (top) + footline (bottom)
   - Esc overview grouped by section, navigable by scrolling
   Talk metadata comes from window.TALK (set in index.html).
   ============================================================ */
window.addEventListener('DOMContentLoaded', function () {
  var TALK = window.TALK || {};

  Reveal.initialize({
    hash: true,
    controls: true,
    controlsLayout: 'edges',
    controlsBackArrows: 'visible',
    controlsTutorial: false,
    progress: false,
    slideNumber: false,             // our footline shows the page number
    center: true,
    transition: 'slide',
    backgroundTransition: 'fade',
    navigationMode: 'linear',       // 1-D: step through every slide in order
    hideInactiveCursor: true,
    hideCursorTime: 2500,
    overview: false,                // replaced by the custom pan/zoom map view
    plugins: [RevealNotes, RevealHighlight, RevealZoom, RevealChalkboard],

    keyboard: {                     // any arrow steps the linear sequence
      38: function () { Reveal.prev(); },   // up
      40: function () { Reveal.next(); }    // down
    },

    chalkboard: {
      boardmarkerWidth: 3, chalkWidth: 5, chalkEffect: 0.6,
      color: ['rgba(0,62,116,1)', 'rgba(255,255,255,1)'],
      toggleChalkboardButton: false, toggleNotesButton: false
    }
  }).then(function () {
    renderMath();
    buildSectionIndex();
    updateChrome();
    Reveal.on('slidechanged', updateChrome);
    if (window.MapView) MapView.init();
    if (window.Narration) Narration.init();
    setupPdfButton();
    registerServiceWorker();
  });

  /* ---- section bookkeeping ---- */
  var sections = [];   // horizontal <section data-section="..."> stacks, in order
  function buildSectionIndex() {
    sections = Array.prototype.slice
      .call(document.querySelectorAll('.reveal > .slides > section[data-section]'));
  }
  function sectionOf(slide) {
    var stack = slide.closest('section[data-section]');
    return stack ? stack.getAttribute('data-section') : null;
  }
  function sectionPos(slide) {
    var stack = slide.closest('section[data-section]');
    var i = sections.indexOf(stack);
    return { k: i + 1, m: sections.length };
  }

  /* ---- Beamer chrome: headline + footline ---- */
  function updateChrome() {
    var hl = document.getElementById('headline');
    var fl = document.getElementById('footline');
    var s = Reveal.getCurrentSlide();
    if (!s || !hl || !fl) return;

    var plain = s.classList.contains('plain') || s.classList.contains('section-divider');
    var sec = sectionOf(s);
    if (plain || !sec) { hl.classList.add('hidden'); fl.classList.add('hidden'); return; }

    hl.classList.remove('hidden'); fl.classList.remove('hidden');
    var pos = sectionPos(s);
    var prog = s.closest('section[data-section]').getAttribute('data-prog');
    hl.querySelector('.sec').textContent = sec;
    hl.querySelector('.prog').textContent = prog !== null ? prog : 'Section ' + pos.k + ' / ' + pos.m;

    // slides in a data-appendix section are numbered separately and excluded from the main total
    var n = (typeof Reveal.getSlidePastCount === 'function' ? Reveal.getSlidePastCount() : 0) + 1;
    var N = Reveal.getTotalSlides();
    var app = document.querySelector('.reveal > .slides > section[data-appendix]');
    var appAll = app ? Array.prototype.slice.call(app.querySelectorAll(':scope > section')) : [];
    var appContent = appAll.filter(function (x) { return !x.classList.contains('section-divider'); });
    var k = appContent.indexOf(s);
    var page = k >= 0 ? 'Backup ' + (k + 1) + ' / ' + appContent.length : n + ' / ' + (N - appAll.length);
    fl.querySelector('.a').textContent =
      (TALK.author || 'Presenter') + (TALK.institution ? ' (' + TALK.institution + ')' : '');
    fl.querySelector('.t').textContent = TALK.title || document.title;
    fl.querySelector('.d').textContent = (TALK.date ? TALK.date + '  ·  ' : '') + page;
  }

  /* ---- offline KaTeX ---- */
  function renderMath() {
    if (!window.renderMathInElement) return;
    renderMathInElement(document.querySelector('.reveal .slides'), {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false }
      ], throwOnError: false
    });
  }

  /* ---- floating "Download PDF": first slide only ---- */
  function setupPdfButton() {
    var btns = ['dlPdf', 'authorLink'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!btns.length) return;
    function update() {
      var i = Reveal.getIndices();
      var first = i.h === 0 && (i.v || 0) === 0;
      btns.forEach(function (b) { b.classList.toggle('hidden', !first); });
    }
    Reveal.on('slidechanged', update); update();
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  }
});
