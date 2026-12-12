/* WinJustice site scripts — no dependencies */
(function () {
  'use strict';

  // Sticky header shadow
  var header = document.querySelector('.wj-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
    var top = document.querySelector('.wj-totop');
    if (top) top.classList.toggle('is-visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  // Mega menu (hover with intent + click/keyboard)
  var megaItems = document.querySelectorAll('.wj-has-mega');
  var backdrop = document.querySelector('.wj-mega-backdrop');
  var openTimer, closeTimer, openId = null;
  function openMega(id) {
    clearTimeout(closeTimer);
    if (openId === id) return;
    closeMega(true);
    var panel = document.querySelector('[data-mega-panel="' + id + '"]');
    var li = document.querySelector('.wj-has-mega[data-mega="' + id + '"]');
    if (!panel) return;
    panel.classList.add('is-open'); li.classList.add('is-open'); li.querySelector('a').setAttribute('aria-expanded', 'true');
    backdrop && backdrop.classList.add('is-open');
    openId = id;
  }
  function closeMega(now) {
    var doClose = function () {
      document.querySelectorAll('.wj-mega.is-open').forEach(function (p) { p.classList.remove('is-open'); });
      document.querySelectorAll('.wj-has-mega.is-open').forEach(function (l) { l.classList.remove('is-open'); l.querySelector('a').setAttribute('aria-expanded', 'false'); });
      backdrop && backdrop.classList.remove('is-open');
      openId = null;
    };
    if (now) doClose(); else closeTimer = setTimeout(doClose, 160);
  }
  megaItems.forEach(function (li) {
    var id = li.getAttribute('data-mega');
    li.addEventListener('mouseenter', function () { clearTimeout(openTimer); openTimer = setTimeout(function () { openMega(id); }, 90); });
    li.addEventListener('mouseleave', function () { clearTimeout(openTimer); closeMega(false); });
    li.querySelector('a').addEventListener('click', function (e) {
      if (window.matchMedia('(hover: none)').matches || e.detail === 0) { // touch or keyboard
        if (openId !== id) { e.preventDefault(); openMega(id); }
      }
    });
  });
  document.querySelectorAll('.wj-mega').forEach(function (p) {
    p.addEventListener('mouseenter', function () { clearTimeout(closeTimer); });
    p.addEventListener('mouseleave', function () { closeMega(false); });
  });
  backdrop && backdrop.addEventListener('click', function () { closeMega(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMega(true); closeSearch(); } });

  // Region selector (touch)
  var region = document.querySelector('.wj-region');
  if (region) {
    region.querySelector('.wj-region__btn').addEventListener('click', function (e) { e.stopPropagation(); region.classList.toggle('is-open'); });
    document.addEventListener('click', function () { region.classList.remove('is-open'); });
  }

  // Search overlay with client-side index
  var search = document.querySelector('.wj-search');
  var searchInput = search && search.querySelector('input');
  var results = search && search.querySelector('.wj-search__results');
  var index = [];
  try { index = JSON.parse(document.getElementById('wj-search-index').textContent); } catch (err) {}
  function openSearch() { if (!search) return; search.classList.add('is-open'); document.body.style.overflow = 'hidden'; setTimeout(function () { searchInput.focus(); }, 50); }
  function closeSearch() { if (!search) return; search.classList.remove('is-open'); document.body.style.overflow = ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function runSearch(q) {
    q = (q || '').trim().toLowerCase();
    results.innerHTML = '';
    if (q.length < 2) return;
    var terms = q.split(/\s+/);
    var scored = index.map(function (it) {
      var hay = (it.t + ' ' + it.d + ' ' + it.c).toLowerCase(), score = 0;
      terms.forEach(function (t) { if (it.t.toLowerCase().indexOf(t) > -1) score += 5; if (hay.indexOf(t) > -1) score += 1; });
      return { it: it, score: score };
    }).filter(function (r) { return r.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 12);
    if (!scored.length) { results.innerHTML = '<li class="wj-search__none">No pages match "' + esc(q) + '". Try a broader term, or <a href="' + esc(document.querySelector('.wj-mnav__single') ? document.querySelector('.wj-mnav__single').href : '#') + '" style="text-decoration:underline">contact us</a>.</li>'; return; }
    scored.forEach(function (r) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="' + esc(r.it.u) + '"><small>' + esc(r.it.c) + '</small><strong>' + esc(r.it.t) + '</strong><span>' + esc(r.it.d) + '</span></a>';
      results.appendChild(li);
    });
  }
  document.querySelectorAll('.wj-search-btn').forEach(function (b) { b.addEventListener('click', openSearch); });
  if (search) {
    search.querySelector('.wj-search__close').addEventListener('click', closeSearch);
    searchInput.addEventListener('input', function () { runSearch(searchInput.value); });
    search.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { searchInput.value = b.getAttribute('data-q'); runSearch(searchInput.value); searchInput.focus(); }); });
  }

  // Mobile nav
  var burger = document.querySelector('.wj-burger');
  var mnav = document.querySelector('.wj-mnav');
  var closeBtn = document.querySelector('.wj-mnav__close');
  if (burger && mnav) {
    burger.addEventListener('click', function () { mnav.classList.add('is-open'); document.body.style.overflow = 'hidden'; });
    closeBtn && closeBtn.addEventListener('click', function () { mnav.classList.remove('is-open'); document.body.style.overflow = ''; });
  }

  // Back to top
  var totop = document.querySelector('.wj-totop');
  if (totop) totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.wj-reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.wj-reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  // Case assessment tool
  var tool = document.querySelector('[data-wj-tool]');
  if (tool) {
    var qs = Array.prototype.slice.call(tool.querySelectorAll('.wj-q'));
    var idx = 0, answers = {};
    var bar = tool.querySelector('.wj-tool__progress i');
    var prevB = tool.querySelector('[data-prev]'), nextB = tool.querySelector('[data-next]');
    var stepLbl = tool.querySelector('[data-step]');
    function show(i) {
      qs.forEach(function (q, k) { q.classList.toggle('is-active', k === i); });
      bar.style.width = ((i) / qs.length * 100) + '%';
      prevB.style.visibility = i === 0 ? 'hidden' : 'visible';
      nextB.textContent = i === qs.length - 1 ? 'See indicative result' : 'Continue';
      stepLbl.textContent = 'Question ' + (i + 1) + ' of ' + qs.length;
      tool.querySelector('.wj-tool__nav').style.display = 'flex';
      tool.querySelector('.wj-result').classList.remove('is-active');
    }
    tool.querySelectorAll('.wj-opt').forEach(function (opt) {
      opt.addEventListener('click', function () {
        var q = opt.closest('.wj-q');
        q.querySelectorAll('.wj-opt').forEach(function (o) { o.classList.remove('is-selected'); });
        opt.classList.add('is-selected');
        opt.querySelector('input').checked = true;
        answers[q.dataset.key] = parseInt(opt.querySelector('input').value, 10);
      });
    });
    prevB.addEventListener('click', function () { if (idx > 0) { idx--; show(idx); } });
    nextB.addEventListener('click', function () {
      var key = qs[idx].dataset.key;
      if (answers[key] === undefined) { qs[idx].querySelector('.wj-q__help').style.color = '#E0282E'; return; }
      if (idx < qs.length - 1) { idx++; show(idx); return; }
      // result
      var total = 0, max = 0, flags = [];
      qs.forEach(function (q) {
        total += answers[q.dataset.key];
        max += parseInt(q.dataset.max, 10);
        if (answers[q.dataset.key] === 0 && q.dataset.flag) flags.push(q.dataset.flag);
      });
      var pct = total / max;
      var res = tool.querySelector('.wj-result');
      var badge = res.querySelector('.wj-result__badge');
      var title = res.querySelector('[data-res-title]');
      var text = res.querySelector('[data-res-text]');
      var list = res.querySelector('[data-res-flags]');
      badge.classList.remove('good');
      if (pct >= 0.72 && flags.length === 0) {
        badge.textContent = 'Strong candidate for funding'; badge.classList.add('good');
        title.textContent = 'Your matter appears to fit our funding criteria.';
        text.textContent = 'On the information you have given, the claim has the core features we look for: a clear legal basis, a solvent and identifiable defendant, a recoverable value that supports a non-recourse investment, and a dispute forum we know well. The next step is a confidential call with our team.';
      } else if (pct >= 0.45) {
        badge.textContent = 'Possible candidate, further review needed';
        title.textContent = 'Your matter may be fundable, subject to further information.';
        text.textContent = 'Some elements are promising and others need more detail before we can take a view. This is common at an early stage. We suggest sharing a short claim summary so our assessment team can review it under NDA.';
      } else {
        badge.textContent = 'Unlikely to meet our criteria as described';
        title.textContent = 'As described, the matter is unlikely to meet our funding criteria.';
        text.textContent = 'Litigation funding only works where the economics and the prospects both hold. That does not mean the claim lacks merit, and circumstances change. You are welcome to contact us with more detail, or to revisit this once the position develops.';
      }
      list.innerHTML = '';
      flags.forEach(function (f) { var li = document.createElement('li'); li.textContent = f; list.appendChild(li); });
      list.parentNode.style.display = flags.length ? 'block' : 'none';
      qs.forEach(function (q) { q.classList.remove('is-active'); });
      tool.querySelector('.wj-tool__nav').style.display = 'none';
      bar.style.width = '100%';
      stepLbl.textContent = 'Indicative result';
      res.classList.add('is-active');
    });
    tool.querySelector('[data-restart]').addEventListener('click', function () {
      answers = {}; idx = 0;
      tool.querySelectorAll('.wj-opt').forEach(function (o) { o.classList.remove('is-selected'); o.querySelector('input').checked = false; });
      show(0);
    });
    show(0);
  }

  // Glossary letter filter (scroll only)
  // Current-year in footer
  var y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();

/* Funding economics illustrator */
(function () {
  var el = document.querySelector('[data-wj-econ]');
  if (!el) return;
  var claimIn = el.querySelector('[data-in="claim"]'), budgetIn = el.querySelector('[data-in="budget"]'), costsIn = el.querySelector('[data-in="costs"]');
  var model = '3';
  function fmt(n) { return 'AED ' + Math.round(n).toLocaleString('en-US'); }
  function pct(a, b) { return b ? Math.round(a / b * 100) + '%' : '0%'; }
  function calc() {
    var claim = parseFloat(claimIn.value) * 1e6, budget = parseFloat(budgetIn.value) * 1e6, costs = parseFloat(costsIn.value) / 100;
    if (budget > claim * 0.9) { budget = claim * 0.9; }
    var proceeds = claim + budget * costs; // recovered costs added
    var repay = Math.min(budget, proceeds);
    var mult = model === '2' ? 2 : 3;
    var ret;
    if (model === 'p30') ret = proceeds * 0.30;
    else if (model === 'max') ret = Math.max(budget * 3 - repay, proceeds * 0.30);
    else ret = budget * mult - repay; // multiple includes repayment of principal
    if (ret < 0) ret = 0;
    var remaining = proceeds - repay;
    if (ret > remaining) ret = remaining;
    var keep = proceeds - repay - ret;
    el.querySelector('[data-out="claim"]').textContent = fmt(claim);
    el.querySelector('[data-out="budget"]').textContent = fmt(budget);
    el.querySelector('[data-out="costs"]').textContent = Math.round(costs * 100) + '%';
    el.querySelector('[data-out="model"]').textContent = { '2': '2× the investment', '3': '3× the investment', 'p30': '30% of proceeds', 'max': 'Greater of 3× or 30%' }[model];
    el.querySelector('[data-bar="c"]').style.width = (repay / proceeds * 100) + '%';
    el.querySelector('[data-bar="f"]').style.width = (ret / proceeds * 100) + '%';
    el.querySelector('[data-bar="k"]').style.width = (keep / proceeds * 100) + '%';
    el.querySelector('[data-leg="c"]').textContent = fmt(repay);
    el.querySelector('[data-leg="f"]').textContent = fmt(ret);
    el.querySelector('[data-leg="fpct"]').textContent = pct(ret, proceeds) + ' of proceeds';
    el.querySelector('[data-leg="k"]').textContent = fmt(keep);
    el.querySelector('[data-leg="kpct"]').textContent = pct(keep, proceeds) + ' of proceeds';
    el.querySelector('[data-leg="budget"]').textContent = fmt(budget);
  }
  [claimIn, budgetIn, costsIn].forEach(function (i) { i.addEventListener('input', calc); });
  el.querySelectorAll('[data-model]').forEach(function (b) { b.addEventListener('click', function () { el.querySelectorAll('[data-model]').forEach(function (x) { x.classList.remove('is-on'); }); b.classList.add('is-on'); model = b.getAttribute('data-model'); calc(); }); });
  calc();
})();

/* WinJustice assistant: guided answers, no external calls */
(function () {
  var root = document.querySelector('[data-wj-chat]');
  if (!root) return;
  var kb; try { kb = JSON.parse(document.getElementById('wj-chat-kb').textContent); } catch (e) { return; }
  var L = kb.links;
  var launch = root.querySelector('.wj-chat__launch'), panel = root.querySelector('.wj-chat__panel'), log = root.querySelector('.wj-chat__log'), quick = root.querySelector('.wj-chat__quick'), form = root.querySelector('.wj-chat__form'), input = form.querySelector('input');
  var topics = [
    { id: 'what', q: 'What is litigation funding?', k: ['what is', 'litigation funding', 'third party', 'dispute finance', 'explain', 'mean'],
      a: '<p>Litigation funding is capital provided by a third party to pay the costs of pursuing a legal claim, in exchange for an agreed share of the proceeds if the claim succeeds.</p><p>It is <strong>non-recourse</strong>: if the claim fails, you do not repay the funder. You keep your lawyers and control of the case.</p><p><a href="' + L.what + '">Read the full explanation</a></p>' },
    { id: 'cost', q: 'What does it cost?', k: ['cost', 'price', 'fee', 'expensive', 'percentage', 'multiple', 'return', 'how much'],
      a: '<p>The funder\'s return is set in advance as a multiple of the amount invested, a percentage of the proceeds (commonly 20 to 40 percent), or the greater of the two. It is paid only from a successful recovery.</p><p>There are no application or assessment fees.</p><p><a href="' + L.cost + '">See structures and worked examples</a></p>' },
    { id: 'eligible', q: 'Is my claim eligible?', k: ['eligible', 'qualify', 'criteria', 'my case', 'my claim', 'fund my', 'minimum', 'value', 'size'],
      a: '<p>We look for a commercial claim with a clear legal basis, realistic and well-evidenced damages, a defendant that can pay, and a recovery several times larger than the budget needed to achieve it.</p><p>The quickest way to find out is the two-minute <a href="' + L.assess + '">case assessment</a>, or read our <a href="' + L.criteria + '">funding criteria</a>.</p>' },
    { id: 'how', q: 'How does the process work?', k: ['process', 'how does', 'how it works', 'steps', 'stages', 'long', 'timeline', 'nda', 'confidential'],
      a: '<p>Five stages: a short outline of the claim and an NDA; application review and due diligence; a term sheet and Litigation Funding Agreement; funding paid as the case proceeds; and distribution of proceeds on success.</p><p>We aim to give an initial view within two working days.</p><p><a href="' + L.how + '">How funding works</a></p>' },
    { id: 'apply', q: 'How do I apply?', k: ['apply', 'application', 'submit', 'start', 'contact', 'speak', 'call', 'email', 'talk'],
      a: '<p>Send us a confidential outline through the <a href="' + L.apply + '">application form</a>. No documents are needed at this stage; we send our NDA first.</p><p>Or reach us directly: ' + kb.phone + ' · ' + kb.email + '</p>' },
    { id: 'lose', q: 'What if we lose?', k: ['lose', 'fail', 'unsuccessful', 'risk', 'repay', 'adverse', 'security for costs'],
      a: '<p>If the claim fails, you do not repay our investment. The loss is ours.</p><p>Where the forum shifts costs (DIFC, ADGM, arbitration), our agreement states whether and how far we cover adverse costs, and we arrange ATE insurance where appropriate.</p><p><a href="' + L.faq + '">More in the FAQ</a></p>' },
    { id: 'control', q: 'Who controls the case?', k: ['control', 'settle', 'settlement', 'decision', 'lawyer', 'counsel', 'strategy'],
      a: '<p>You and your lawyers. We receive reporting and are consulted on major steps, and the agreement sets out how any disagreement about settlement is resolved. We never direct strategy or contact the other side.</p>' },
    { id: 'where', q: 'Where do you fund?', k: ['where', 'jurisdiction', 'difc', 'adgm', 'onshore', 'dubai', 'abu dhabi', 'diac', 'arbitrat', 'icc', 'international', 'saudi', 'gcc', 'enforce'],
      a: '<p>UAE onshore courts, the DIFC and ADGM Courts, DIAC and arbitrateAD arbitration, international arbitration (ICC, LCIA, SIAC and others), GCC and MENA disputes, and cross-border enforcement of awards and judgments.</p><p><a href="' + L.juris + '">All jurisdictions</a> · <a href="' + L.framework + '">Legal framework</a></p>' },
    { id: 'sectors', q: 'Which disputes do you fund?', k: ['sector', 'construction', 'energy', 'ip', 'intellectual', 'brand', 'data', 'bank', 'finance', 'shareholder', 'real estate', 'shipping', 'trade', 'type of'],
      a: '<p>Commercial disputes of significant value: construction and infrastructure, energy, intellectual property, luxury and brand protection, data and technology, banking and finance, shareholder and joint-venture, real estate, trade and shipping, and the enforcement of awards and judgments.</p><p>We do not fund personal injury, family, criminal or consumer matters.</p><p><a href="' + L.sectors + '">All sectors</a></p>' },
    { id: 'firms', q: 'I am a lawyer. How do we work together?', k: ['law firm', 'lawyer', 'firm', 'counsel', 'refer', 'introduce', 'portfolio'],
      a: '<p>Most of our matters come through counsel. Send an outline, we sign an NDA, and we give a first view within days. Fees are paid monthly within the agreed budget and we never interfere with strategy. Firm-level facilities are also available for conditional-fee portfolios.</p><p><a href="' + L.lawfirms + '">Working with law firms</a></p>' },
    { id: 'who', q: 'Who is WinJustice?', k: ['who are you', 'about', 'winjustice', 'team', 'obaid', 'founder', 'company', 'first'],
      a: '<p>WinJustice is the UAE\'s first litigation funding firm, headquartered in Abu Dhabi Global Market and led by Managing Director Obaid Bin Mes\'har. We fund meritorious commercial claims across the UAE, the Gulf and internationally.</p><p><a href="' + L.team + '">Our team</a></p>' }
  ];
  var starters = ['what', 'eligible', 'cost', 'apply'];
  function add(html, who) { var d = document.createElement('div'); d.className = 'wj-msg wj-msg--' + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function typing() { return add('<span class="wj-typing"><span></span><span></span><span></span></span>', 'bot'); }
  function setQuick(ids) {
    quick.innerHTML = '';
    ids.forEach(function (id) { var t = topics.filter(function (x) { return x.id === id; })[0]; if (!t) return; var b = document.createElement('button'); b.type = 'button'; b.textContent = t.q; b.addEventListener('click', function () { ask(t.q, t); }); quick.appendChild(b); });
  }
  function match(text) {
    var s = text.toLowerCase(), best = null, score = 0;
    topics.forEach(function (t) { var sc = 0; t.k.forEach(function (k) { if (s.indexOf(k) > -1) sc += k.length; }); if (sc > score) { score = sc; best = t; } });
    return best;
  }
  function ask(text, t) {
    add(text.replace(/[<>]/g, ''), 'user');
    var ty = typing();
    setTimeout(function () {
      ty.remove();
      t = t || match(text);
      if (t) {
        add(t.a, 'bot');
        var next = topics.filter(function (x) { return x.id !== t.id; }).slice(0, 4).map(function (x) { return x.id; });
        if (t.id !== 'apply') next.unshift('apply');
        setQuick(next.slice(0, 4));
      } else {
        add('<p>I can answer general questions about litigation funding and how WinJustice works. For anything about a specific claim, the most useful step is a confidential outline through the <a href="' + L.apply + '">application form</a>, or a message to ' + kb.email + '.</p>', 'bot');
        setQuick(starters);
      }
    }, 500);
  }
  function open() { root.classList.add('is-open'); panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); if (!log.children.length) { add('<p>Welcome. I can explain how litigation funding works, what it costs, and whether a claim is likely to qualify. Nothing you type here is stored.</p><p>What would you like to know?</p>', 'bot'); setQuick(starters); } setTimeout(function () { input.focus(); }, 50); }
  function close() { root.classList.remove('is-open'); panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); }
  var teaser = root.querySelector('.wj-chat__teaser'), dismissed = false;
  try { dismissed = sessionStorage.getItem('wjTeaser') === '1'; } catch (e) {}
  function hideTeaser() { if (teaser) teaser.hidden = true; try { sessionStorage.setItem('wjTeaser', '1'); } catch (e) {} }
  if (teaser && !dismissed) {
    setTimeout(function () { if (!root.classList.contains('is-open')) { teaser.hidden = false; var d = document.createElement('span'); d.className = 'wj-chat__dot'; launch.appendChild(d); } }, 3500);
    teaser.addEventListener('click', function (e) { if (e.target.closest('.wj-chat__teaser-close')) { e.stopPropagation(); hideTeaser(); return; } hideTeaser(); open(); });
  }
  launch.addEventListener('click', function () { hideTeaser(); var d = launch.querySelector('.wj-chat__dot'); if (d) d.remove(); open(); });
  root.querySelector('.wj-chat__close').addEventListener('click', close);
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; ask(v); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('is-open')) close(); });
})();
