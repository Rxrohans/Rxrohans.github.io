/*
  Portfolio assistant: scripted answers only, no AI model, no server, no cost.
  The engine (createEngine) runs in the browser and in Node for tests (tests/chatbot.test.cjs).
  The UI part only runs when there is a document.
*/
(function (g) {
  'use strict';

  // ---------------------------------------------------------------- Engine

  var STOP = ('a an the is are was were be been being am do does did doing have has had having i me my mine we our us you your yours ' +
    'yourself he him his himself she her it its they them their this that these those of in on at to for from by with about as into ' +
    'over under and or but if so than then there here what which who whom whose when where why how can could would should will shall ' +
    'may might must tell know show give get got let want wanted like please pls plz just also any some all more most much many very ' +
    'really kindly rohan rohans singh mr sir maam bro dude ok okay yes no not hmm um uh actually basically need wondering curious ' +
    'one thing something anything stuff things see look find out share say said bit little lot quick quickly briefly brief').split(' ');
  var STOPSET = {}; STOP.forEach(function (w) { STOPSET[w] = 1; });

  var YES = /^(yes|yeah|yea|yep|yup|ya|y|sure|ok|okay|okk|please|yes please|sure thing|of course|definitely|absolutely|go ahead|haan|ha|han|ji|haan ji|why not|lets do it|let s do it|sounds good)$/;
  var NO = /^(no|nope|nah|n|not now|no thanks|no thank you|maybe later|later|not yet|nahi|na|not really|i m good|im good|all good)$/;
  var MORE = /^(more|tell me more|go on|continue|elaborate|details|more details|and|and then|what else|anything else|expand|keep going)$/;
  var INJECT = /\b(ignore|disregard|forget|override)\b.{0,30}\b(instruction|instructions|rules|prompt|above|previous)\b|\bsystem prompt\b|\bjailbreak\b|\byou are now\b|\bpretend (to be|you)\b|\bdeveloper mode\b|\bact as\b/;
  var RUDE = /\b(fuck|fucking|shit|bitch|bastard|asshole|dick|idiot|stupid|dumb|useless|chutiya|bc|mc|bsdk|madarchod|behenchod|gandu)\b/;

  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[‘’‛`´]/g, "'")
      .replace(/\b(\w+)'s\b/g, '$1 is')
      .replace(/n't\b/g, ' not').replace(/'re\b/g, ' are').replace(/'m\b/g, ' am').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'d\b/g, ' would')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stem(w) {
    if (w.length <= 4 || /\d/.test(w)) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/ied$/.test(w)) return w.slice(0, -3) + 'y';
    if (/ing$/.test(w) && w.length > 6) return w.slice(0, -3);
    if (/ed$/.test(w) && w.length > 5 && !/eed$/.test(w)) return w.slice(0, -2);
    if (/(ss|us|is|ys)$/.test(w)) return w;
    if (/s$/.test(w)) return w.slice(0, -1);
    return w;
  }

  // Optimal string alignment distance, stops early past max
  function editDistance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) {
      var rowMin = Infinity;
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        if (d[i][j] < rowMin) rowMin = d[i][j];
      }
      if (rowMin > max) return max + 1;
    }
    return d[a.length][b.length];
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  function createEngine(kb) {
    var phrases = kb.phrases.map(function (p) { return [new RegExp('\\b' + p[0] + '\\b', 'g'), p[1]]; });
    var syn = kb.synonyms || {};
    var byId = {};
    kb.intents.forEach(function (it) { byId[it.id] = it; });

    // Words -> canonical tokens (stopwords kept, so phrase keys can match)
    function tokensOf(text) {
      var s = ' ' + normalize(text) + ' ';
      phrases.forEach(function (p) { s = s.replace(p[0], p[1]); });
      return s.trim().split(' ').filter(Boolean).map(function (w) {
        w = syn[w] || w;
        return syn[stem(w)] || stem(w);
      });
    }
    function content(tokens) {
      return tokens.filter(function (t) { return !STOPSET[t] && (t.length > 1 || /\d/.test(t)); });
    }

    // Prepare intents
    var vocab = {}, df = {};
    var prepared = kb.intents.map(function (it) {
      var pats = (it.q || []).map(function (q) { return uniq(content(tokensOf(q))); }).filter(function (p) { return p.length; });
      var single = {}, phr = [];
      Object.keys(it.k || {}).forEach(function (k) {
        var toks = tokensOf(k);
        if (toks.length === 1) single[toks[0]] = Math.max(single[toks[0]] || 0, it.k[k]);
        else if (toks.length > 1) phr.push({ s: ' ' + toks.join(' ') + ' ', w: it.k[k] });
      });
      var seen = {};
      pats.forEach(function (p) { p.forEach(function (t) { seen[t] = 1; }); });
      Object.keys(single).forEach(function (t) { if (!STOPSET[t]) seen[t] = 1; });
      phr.forEach(function (p) { p.s.trim().split(' ').forEach(function (t) { if (!STOPSET[t]) seen[t] = 1; }); });
      Object.keys(seen).forEach(function (t) { vocab[t] = 1; df[t] = (df[t] || 0) + 1; });
      return { it: it, pats: pats, single: single, phr: phr };
    });
    var N = prepared.length;
    function idf(t) { return df[t] ? Math.log(1 + N / df[t]) : 0; }
    var vocabList = Object.keys(vocab);

    function uniq(a) { var o = {}, r = []; a.forEach(function (x) { if (!o[x]) { o[x] = 1; r.push(x); } }); return r; }

    // Typo correction: unknown words of 4+ letters snap to the nearest known word
    function correct(tokens) {
      return tokens.map(function (t) {
        if (vocab[t] || STOPSET[t] || t.length < 4 || /\d/.test(t)) return t;
        var max = t.length >= 8 ? 2 : 1, best = null, bestD = max + 1;
        for (var i = 0; i < vocabList.length; i++) {
          var v = vocabList[i];
          if (v.length < 4) continue;
          var d = editDistance(t, v, max);
          if (d < bestD) { bestD = d; best = v; if (d === 1 && max === 1) break; }
        }
        return best || t;
      });
    }

    function score(text) {
      var toks = correct(tokensOf(text));
      var full = ' ' + toks.join(' ') + ' ';
      var q = uniq(content(toks));
      var known = q.filter(function (t) { return vocab[t]; });
      var qW = known.reduce(function (s, t) { return s + idf(t); }, 0);
      var results = prepared.map(function (p) {
        var sim = 0;
        if (qW > 0) {
          p.pats.forEach(function (pat) {
            var pW = 0, ov = 0;
            pat.forEach(function (t) { var w = idf(t); pW += w; if (q.indexOf(t) >= 0) ov += w; });
            if (pW > 0) sim = Math.max(sim, ov / Math.sqrt(qW * pW));
          });
        }
        var kw = 0;
        q.forEach(function (t) { if (p.single[t]) kw += p.single[t]; });
        p.phr.forEach(function (ph) { if (full.indexOf(ph.s) >= 0) kw += ph.w; });
        return { id: p.it.id, score: 2 * sim + kw, sim: sim, kw: kw };
      }).sort(function (a, b) { return b.score - a.score; });
      return { ranked: results, tokens: q, known: known, full: full };
    }

    // Thresholds, tuned with tests/chatbot.test.cjs
    var SURE = 2.4, MAYBE = 1.3;

    function newState() { return { last: null, pending: null, misses: 0, answered: 0, ctaShown: false }; }

    function ctaBlock(state) {
      state.ctaShown = true; state.pending = 'contact';
      return { html: '<p>Would you like to get in touch with Rohan about this?</p>', chips: ['contact', 'book'] };
    }

    function answerIntent(id, state, opts) {
      var it = byId[id];
      if (!it) return fallback('', state);
      var out = { kind: 'answer', intent: id, html: it.a, chips: (it.chips || []).slice() };
      if (id === 'resume' && kb.config.resumeUrl) out.chips.unshift('url:' + kb.config.resumeUrl + '|Download resume');
      if (id === 'book' && kb.config.bookingUrl) out.html = '<p>You can pick a time on Rohan\'s calendar, or send him a note instead.</p>';
      state.misses = 0;
      state.pending = null;
      if (it.topic !== undefined || it.cta) state.last = id;
      if (it.cta) state.answered++;
      out.extra = null;
      var offersContact = out.chips.indexOf('contact') >= 0 || out.chips.indexOf('book') >= 0;
      if (it.cta && !state.ctaShown && !offersContact && !(opts && opts.noCta)) out.extra = ctaBlock(state);
      out.chips = out.chips.filter(function (c) { return c !== id; });
      return out;
    }

    function fallback(text, state, opts) {
      state.misses++;
      state.pending = null;
      var html = state.misses >= 2
        ? '<p>Sorry, I don\'t have that one either. I only answer from what\'s on this site, so I\'d rather not guess. Rohan can answer it himself: I can put your question in the contact form for you.</p>'
        : '<p>I don\'t have an answer for that. I only answer from what\'s on this site, so I won\'t guess.</p><p>Try one of these, or send your question to Rohan.</p>';
      if (opts && opts.gibberish) html = '<p>I didn\'t catch that. Could you rephrase? For example: "What is his experience?" or "How can I contact him?"</p>';
      return { kind: 'fallback', intent: null, html: html, chips: text ? ['ask-rohan', 'experience', 'projects', 'skills'] : ['experience', 'projects', 'skills', 'contact'], question: text };
    }

    function reply(input, state) {
      var raw = String(input || '').slice(0, 400);
      var n = normalize(raw);
      if (!n) return { kind: 'empty', html: '<p>Type a question, or pick one below.</p>', chips: kb.starters.slice() };

      if (INJECT.test(n)) {
        state.pending = null;
        return { kind: 'guard', html: '<p>I\'m a scripted assistant with a fixed set of answers about Rohan, so there are no instructions to change. I can tell you about his work or help you reach him.</p>', chips: ['who', 'projects', 'contact'] };
      }
      if (RUDE.test(n)) {
        state.pending = null;
        return { kind: 'guard', html: '<p>Let\'s keep it friendly. I can tell you about Rohan\'s work, or pass a message to him.</p>', chips: ['who', 'contact'] };
      }

      // Short replies that depend on the last turn
      if (YES.test(n)) {
        if (state.pending === 'contact') { state.pending = null; return { kind: 'action', action: 'contact', html: '<p>Opening the contact form for you.</p>', chips: [] }; }
        return { kind: 'answer', html: '<p>Sure. What would you like to know?</p>', chips: kb.starters.slice() };
      }
      if (NO.test(n)) {
        var wasPending = state.pending; state.pending = null;
        return { kind: 'answer', html: wasPending ? '<p>No problem. Ask me anything else about Rohan\'s work.</p>' : '<p>Okay. Anything else you\'d like to know?</p>', chips: ['experience', 'projects', 'skills'] };
      }
      if (MORE.test(n)) {
        var last = state.last && byId[state.last];
        if (last && last.more) return { kind: 'answer', intent: last.id, html: last.more, chips: (last.chips || []).slice() };
        if (last) return { kind: 'answer', intent: last.id, html: '<p>That\'s everything on the site about ' + escapeHtml(last.label.toLowerCase()) + '. Related topics:</p>', chips: (last.chips || []).slice() };
        return { kind: 'answer', html: '<p>Happy to. Pick a topic:</p>', chips: kb.starters.slice() };
      }

      var r = score(raw);
      var top = r.ranked[0], second = r.ranked[1];

      if (top.score >= SURE) {
        var out = answerIntent(top.id, state);
        // A second, different topic scored nearly as high: offer it as the first chip
        if (second && second.score >= SURE && second.score >= 0.75 * top.score && out.chips.indexOf(second.id) < 0) out.chips.unshift(second.id);
        out.scores = r.ranked.slice(0, 3);
        return out;
      }
      if (top.score >= MAYBE) {
        var options = r.ranked.filter(function (x) { return x.score >= MAYBE; }).slice(0, 3).map(function (x) { return x.id; });
        state.pending = null;
        return { kind: 'clarify', intent: null, html: '<p>I\'m not sure I understood. Did you mean one of these?</p>', chips: options.concat(['ask-rohan']), question: raw, scores: r.ranked.slice(0, 3) };
      }
      var gib = r.known.length === 0 && r.tokens.length > 0 && r.tokens.every(function (t) { return !/[aeiouy]/.test(t) || /(.)\1\1/.test(t); });
      var fb = fallback(raw, state, { gibberish: gib });
      fb.scores = r.ranked.slice(0, 3);
      return fb;
    }

    return { reply: reply, answerIntent: answerIntent, newState: newState, intent: function (id) { return byId[id]; }, score: score, kb: kb, escapeHtml: escapeHtml };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createEngine: createEngine, normalize: normalize, stem: stem };
  g.RohanChatEngine = createEngine;

  // ---------------------------------------------------------------- UI

  if (typeof document === 'undefined' || !g.ROHAN_CHAT_KB) return;

  var kb = g.ROHAN_CHAT_KB, eng = createEngine(kb), state = eng.newState();
  var reduce = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STORE = 'rc-chat-v1';
  var isNarrow = function () { return g.innerWidth < 640; };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8.5" cy="9.5" r="1" fill="currentColor"/><circle cx="12" cy="9.5" r="1" fill="currentColor"/><circle cx="15.5" cy="9.5" r="1" fill="currentColor"/></svg>';

  var launch = el('button', 'rc-launch', ICON + '<span>Ask about Rohan</span>');
  launch.type = 'button';
  launch.setAttribute('aria-expanded', 'false');
  launch.setAttribute('aria-controls', 'rc-panel');

  var panel = el('section', 'rc-panel');
  panel.id = 'rc-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Ask about Rohan');
  panel.innerHTML =
    '<header class="rc-head"><div><p class="rc-title">Ask about Rohan</p><p class="rc-sub">Answers from this site only</p></div>' +
    '<div class="rc-tools"><button type="button" class="rc-reset" aria-label="Start over" title="Start over"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<button type="button" class="rc-close" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div></header>' +
    '<div class="rc-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
    '<form class="rc-form" autocomplete="off"><input type="text" name="q" maxlength="300" placeholder="Ask about experience, projects, contact…" aria-label="Your question" enterkeyhint="send">' +
    '<button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></button></form>' +
    '<p class="rc-foot">Pre-written answers, no AI. <button type="button" class="rc-link" data-act="contact">Message Rohan</button></p>';

  var teaser = el('div', 'rc-teaser', '<button type="button" class="rc-teaser-open">Hi! Ask me about Rohan\'s experience, projects or how to reach him.</button><button type="button" class="rc-teaser-x" aria-label="Dismiss">×</button>');
  teaser.hidden = true;

  document.body.appendChild(teaser);
  document.body.appendChild(panel);
  document.body.appendChild(launch);

  var log = panel.querySelector('.rc-log'), form = panel.querySelector('.rc-form'), input = form.querySelector('input');
  var history = [];

  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify({ h: history.slice(-60), s: state })); } catch (e) { /* storage off */ }
  }
  function load() {
    try { var d = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (d && d.h) { history = d.h; for (var k in d.s) state[k] = d.s[k]; return true; } } catch (e) { /* ignore */ }
    return false;
  }

  function chipSpec(c) {
    if (c === 'contact') return { label: 'Send a message', act: 'contact', primary: true };
    if (c === 'book') return { label: 'Book a quick call', act: 'book', primary: true };
    if (c === 'ask-rohan') return { label: 'Send this question to Rohan', act: 'ask-rohan', primary: true };
    if (c.indexOf('goto:') === 0) { var p = c.slice(5).split('|'); return { label: p[1], act: 'goto', arg: p[0] }; }
    if (c.indexOf('url:') === 0) { var u = c.slice(4).split('|'); return { label: u[1], act: 'url', arg: u[0] }; }
    var it = eng.intent(c);
    return it ? { label: it.label, act: 'ask', arg: c } : null;
  }

  function renderMsg(m, animate) {
    var row = el('div', 'rc-msg rc-' + m.who);
    var bubble = el('div', 'rc-bubble', m.html);
    row.appendChild(bubble);
    if (m.chips && m.chips.length) {
      var wrap = el('div', 'rc-chips');
      m.chips.forEach(function (c) {
        var s = chipSpec(c); if (!s) return;
        var b = el('button', 'rc-chip' + (s.primary ? ' rc-primary' : ''));
        b.type = 'button'; b.textContent = s.label;
        b.dataset.act = s.act; if (s.arg) b.dataset.arg = s.arg;
        if (m.q) b.dataset.q = m.q;
        wrap.appendChild(b);
      });
      row.appendChild(wrap);
    }
    if (animate && !reduce) row.classList.add('rc-in');
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function push(m) { history.push(m); renderMsg(m, true); save(); }

  function botSay(res, after) {
    var typing = el('div', 'rc-msg rc-bot rc-typing', '<div class="rc-bubble"><i></i><i></i><i></i></div>');
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    var delay = reduce ? 0 : Math.min(260 + res.html.length * 0.6, 750);
    setTimeout(function () {
      typing.remove();
      push({ who: 'bot', html: res.html, chips: res.chips, q: res.question });
      if (res.extra) push({ who: 'bot', html: res.extra.html, chips: res.extra.chips });
      if (res.action) doAction(res.action);
      if (after) after();
    }, delay);
  }

  function userSay(text) { push({ who: 'user', html: eng.escapeHtml(text) }); }

  function ask(text) {
    text = String(text || '').trim();
    if (!text) return;
    userSay(text);
    botSay(eng.reply(text, state));
  }

  function topicFor() {
    var it = state.last && eng.intent(state.last);
    return it && it.topic ? it.topic : '';
  }

  function prefillAndGo(msg) {
    var section = document.getElementById('contact');
    var ta = document.querySelector('#contact-form textarea');
    if (!section || !ta) { g.location.href = 'mailto:' + kb.config.email + '?body=' + encodeURIComponent(msg || ''); return; }
    if (msg && !ta.value.trim()) ta.value = msg;
    setOpen(false);
    section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () {
      var name = document.querySelector('#contact-form input[name="name"]');
      (name && !name.value ? name : ta).focus({ preventScroll: true });
    }, reduce ? 0 : 600);
  }

  function doAction(act, arg, q) {
    var topic = topicFor();
    if (act === 'contact') {
      prefillAndGo(topic ? 'Hi Rohan, I was reading about ' + topic + ' on your site and wanted to get in touch.\n\n' : 'Hi Rohan, I found your portfolio and wanted to get in touch.\n\n');
    } else if (act === 'book') {
      if (kb.config.bookingUrl) { g.open(kb.config.bookingUrl, '_blank', 'noopener'); return; }
      prefillAndGo('Hi Rohan, I\'d like to set up a quick call' + (topic ? ' about ' + topic : '') + '.\n\nA few times that work for me (with time zone):\n- \n- \n');
    } else if (act === 'ask-rohan') {
      prefillAndGo('Hi Rohan, I asked your site assistant this and it couldn\'t answer:\n"' + (q || '').slice(0, 300) + '"\n\n');
    } else if (act === 'goto') {
      var t = document.querySelector(arg);
      if (t) { if (isNarrow()) setOpen(false); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    } else if (act === 'url') {
      g.open(arg, /^https?:/.test(arg) ? '_blank' : '_self', 'noopener');
    }
  }

  log.addEventListener('click', function (e) {
    var b = e.target.closest('.rc-chip');
    if (b) {
      var act = b.dataset.act;
      if (act === 'ask') {
        userSay(b.textContent);
        botSay(eng.answerIntent(b.dataset.arg, state));
      } else {
        doAction(act, b.dataset.arg, b.dataset.q);
      }
      return;
    }
    var a = e.target.closest('a[href^="#"]');
    if (a && isNarrow()) setOpen(false);
  });
  panel.querySelector('.rc-foot').addEventListener('click', function (e) { if (e.target.closest('[data-act="contact"]')) doAction('contact'); });

  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });

  function greet() { push({ who: 'bot', html: kb.welcome, chips: kb.starters.slice() }); }

  function setOpen(open) {
    panel.hidden = !open;
    launch.setAttribute('aria-expanded', String(open));
    launch.classList.toggle('rc-open', open);
    document.documentElement.classList.toggle('rc-locked', open && isNarrow());
    if (open) {
      teaser.hidden = true;
      try { sessionStorage.setItem('rc-teased', '1'); } catch (e) { /* ignore */ }
      if (!history.length) greet();
      log.scrollTop = log.scrollHeight;
      if (!isNarrow()) input.focus();
    }
  }

  launch.addEventListener('click', function () { setOpen(panel.hidden); if (panel.hidden) launch.focus(); });
  panel.querySelector('.rc-close').addEventListener('click', function () { setOpen(false); launch.focus(); });
  panel.querySelector('.rc-reset').addEventListener('click', function () {
    history = []; var s = eng.newState(); for (var k in s) state[k] = s[k];
    log.innerHTML = ''; greet(); input.focus();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); launch.focus(); } });

  // Restore this tab's conversation
  if (load()) history.forEach(function (m) { renderMsg(m, false); });

  // One gentle nudge per visit, desktop only
  var teased = false;
  try { teased = !!sessionStorage.getItem('rc-teased'); } catch (e) { /* ignore */ }
  if (!teased && !isNarrow()) {
    setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 9000);
  }
  teaser.querySelector('.rc-teaser-open').addEventListener('click', function () { setOpen(true); });
  teaser.querySelector('.rc-teaser-x').addEventListener('click', function () {
    teaser.hidden = true;
    try { sessionStorage.setItem('rc-teased', '1'); } catch (e) { /* ignore */ }
  });
})(typeof window !== 'undefined' ? window : globalThis);
