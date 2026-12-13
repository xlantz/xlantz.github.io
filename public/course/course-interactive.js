/* The Persuasion Course: interactive pieces.
   Lessons mark interactive blocks as fenced code with the language quiz, spot,
   diagram or widget. The site and the preview both turn each block into
   <div class="cx" data-kind="..."><pre class="cx-src">raw text</pre></div>;
   this script reads the raw text and builds the piece. With no JavaScript,
   the raw text stays readable. */
(function () {
  'use strict';
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  // Light inline formatting: **bold** and *italic*.
  var fmt = function (s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  };
  var uid = 0;
  var nextId = function (p) { uid += 1; return 'cx-' + p + '-' + uid; };
  var num = function (n, d) {
    d = d === undefined ? 0 : d;
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  var money = function (n) { return (n < 0 ? '−$' : '$') + (Math.abs(n) >= 1e9 ? big(Math.abs(n)) : num(Math.abs(n))); };
  // Short money for chart axes and tooltips: $950, $12.5K, $3.2M, $1.1B, $4.0T.
  var moneyShort = function (y) {
    var a = Math.abs(y), sg = y < 0 ? '−$' : '$';
    if (a >= 1e15) return sg + '1,000T+';
    if (a >= 1e12) return sg + num(a / 1e12, 1) + 'T';
    if (a >= 1e9) return sg + num(a / 1e9, 1) + 'B';
    if (a >= 1e6) return sg + num(a / 1e6, 1) + 'M';
    if (a >= 1e4) return sg + num(a / 1e3, 1) + 'K';
    return sg + num(a);
  };
  var big = function (n) {
    if (n >= 1e15) return 'over 1,000 trillion';
    if (n >= 1e12) return num(n / 1e12, 1) + ' trillion';
    if (n >= 1e9) return num(n / 1e9, 1) + ' billion';
    if (n >= 1e6) return num(n / 1e6, 1) + ' million';
    return num(n);
  };

  // Split "key: value" header lines from "- a :: b" items and free text.
  function parse(src) {
    var meta = {}, items = [], body = [];
    src.replace(/\r/g, '').split('\n').forEach(function (line) {
      var m;
      if (/^\s*$/.test(line)) { body.push(''); return; }
      if ((m = line.match(/^- (.*)$/))) { items.push(m[1].split(' :: ').map(function (x) { return x.trim(); })); return; }
      if ((m = line.match(/^(note|caption):\s?(.*)$/))) { meta[m[1]] = m[2].trim(); return; }
      if ((m = line.match(/^([a-z]+):\s?(.*)$/)) && !body.join('').trim()) { meta[m[1]] = m[2].trim(); return; }
      body.push(line);
    });
    return { meta: meta, items: items, body: body.join('\n').trim() };
  }

  /* ---------- Quiz: instant feedback ---------- */
  function quiz(el, src) {
    var qs = [], cur = null;
    src.replace(/\r/g, '').split('\n').forEach(function (line) {
      var m;
      if ((m = line.match(/^\? (.*)$/))) { cur = { q: m[1].trim(), opts: [] }; qs.push(cur); }
      else if (cur && (m = line.match(/^([+-]) (.*)$/))) {
        var parts = m[2].split(' :: ');
        cur.opts.push({ ok: m[1] === '+', text: parts[0].trim(), why: (parts[1] || '').trim() });
      }
    });
    // Shuffle options in a fixed order per question (seeded by its text), so the
    // right answer's position can't be guessed and stays the same on every visit.
    qs.forEach(function (q) {
      var h = 2166136261;
      for (var c = 0; c < q.q.length; c++) { h ^= q.q.charCodeAt(c); h = Math.imul(h, 16777619) >>> 0; }
      for (var i = q.opts.length - 1; i > 0; i--) {
        h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
        var j = h % (i + 1), t = q.opts[i]; q.opts[i] = q.opts[j]; q.opts[j] = t;
      }
    });
    // Then spread the right answers: within one quiz each position gets a turn,
    // in an order seeded by the first question, so no slot is a safe guess.
    if (qs.length) {
      var n = qs[0].opts.length, slots = [], g = 2166136261;
      for (var c2 = 0; c2 < qs[0].q.length; c2++) { g ^= qs[0].q.charCodeAt(c2); g = Math.imul(g, 16777619) >>> 0; }
      for (var k = 0; k < n; k++) slots.push(k);
      for (var k2 = n - 1; k2 > 0; k2--) {
        g = Math.imul(g ^ (g >>> 16), 2654435761) >>> 0; g = (g ^ (g >>> 13)) >>> 0;
        var r = g % (k2 + 1), tt = slots[k2]; slots[k2] = slots[r]; slots[r] = tt;
      }
      qs.forEach(function (q, qi) {
        var want = slots[qi % n] % q.opts.length, have = -1;
        q.opts.forEach(function (o, oi) { if (o.ok && have < 0) have = oi; });
        if (have >= 0 && have !== want) { var sw = q.opts[want]; q.opts[want] = q.opts[have]; q.opts[have] = sw; }
      });
    }
    var answered = 0, right = 0;
    var box = document.createElement('div');
    box.className = 'cx-quiz';
    box.innerHTML = '<p class="cx-label">Quick check</p>' + qs.map(function (q, i) {
      var name = nextId('q');
      return '<fieldset class="cx-q" data-i="' + i + '"><legend>' + (i + 1) + '. ' + fmt(q.q) + '</legend>' +
        q.opts.map(function (o, j) {
          return '<button type="button" class="cx-opt" data-j="' + j + '" aria-describedby="' + name + '">' + fmt(o.text) + '</button>';
        }).join('') + '<p class="cx-fb" id="' + name + '" aria-live="polite"></p></fieldset>';
    }).join('') + '<p class="cx-score" aria-live="polite"></p><button type="button" class="cx-btn cx-ghost cx-reset" hidden>Try again</button>';
    el.replaceChildren(box);
    box.querySelectorAll('.cx-q').forEach(function (fs) {
      var q = qs[+fs.dataset.i];
      fs.querySelectorAll('.cx-opt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (fs.dataset.done) return;
          fs.dataset.done = '1';
          var o = q.opts[+b.dataset.j];
          var good = q.opts.filter(function (x) { return x.ok; })[0];
          fs.querySelectorAll('.cx-opt').forEach(function (x) {
            var ox = q.opts[+x.dataset.j];
            x.setAttribute('aria-disabled', 'true');
            if (ox.ok) x.classList.add('is-right');
          });
          b.classList.add(o.ok ? 'is-right' : 'is-wrong');
          b.setAttribute('aria-pressed', 'true');
          var fb = fs.querySelector('.cx-fb');
          fb.className = 'cx-fb ' + (o.ok ? 'ok' : 'no');
          fb.innerHTML = (o.ok ? '<strong>Right.</strong> ' : '<strong>Not quite.</strong> ') + fmt(o.why || '') +
            (!o.ok && good && good.why ? ' <span class="cx-also">The answer: ' + fmt(good.text) + (/[.?!]["”']?$/.test(good.text) ? ' ' : '. ') + fmt(good.why) + '</span>' : '');
          answered += 1; if (o.ok) right += 1;
          if (answered === qs.length) {
            box.querySelector('.cx-score').textContent = 'You got ' + right + ' of ' + qs.length + '.';
            box.querySelector('.cx-reset').hidden = false;
          }
        });
      });
    });
    box.querySelector('.cx-reset').addEventListener('click', function () { quiz(el, src); });
  }

  /* ---------- Spot the tactic ---------- */
  function spot(el, src) {
    var p = parse(src);
    var chunks = [];
    var re = /\[\[([^|\]]+)\|([^\]]+)\]\]/g, last = 0, m;
    var pushPlain = function (t) {
      (t.match(/[^.!?\n]+[.!?]*["”']?\s*|\n/g) || []).forEach(function (s) {
        if (s === '\n') chunks.push({ br: true });
        else if (s.trim()) chunks.push({ text: s });
        else if (chunks.length) chunks[chunks.length - 1].text += s;
      });
    };
    while ((m = re.exec(p.body))) {
      pushPlain(p.body.slice(last, m.index));
      chunks.push({ text: m[1], tactic: m[2] });
      last = re.lastIndex;
    }
    pushPlain(p.body.slice(last));
    var total = chunks.filter(function (c) { return c.tactic; }).length;
    var box = document.createElement('div');
    box.className = 'cx-spot';
    var n = 0;
    box.innerHTML = '<p class="cx-label">Spot the tactics</p>' +
      '<p class="cx-how">' + fmt(p.meta.task || 'Tap every phrase that is doing persuasive work on the reader. Then press Check.') + '</p>' +
      '<div class="cx-msg"><p class="cx-msg-head">' + fmt(p.meta.title || 'Message') + (p.meta.from ? '<span>' + fmt(p.meta.from) + '</span>' : '') + '</p><p class="cx-msg-body">' +
      chunks.map(function (c, i) {
        if (c.br) return '<br>';
        if (c.tactic) n += 1;
        return '<span role="button" tabindex="0" class="cx-chunk" aria-pressed="false" data-i="' + i + '">' + esc(c.text.replace(/\s+$/, '')) + '</span>' + (/\s$/.test(c.text) ? ' ' : '');
      }).join('') + '</p></div>' +
      '<div class="cx-row"><button type="button" class="cx-btn cx-check">Check</button><button type="button" class="cx-btn cx-ghost cx-reset">Start over</button></div>' +
      '<div class="cx-result" aria-live="polite"></div>';
    el.replaceChildren(box);
    box.querySelectorAll('.cx-chunk').forEach(function (b) {
      var toggle = function () {
        if (box.dataset.checked) return;
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      };
      b.addEventListener('click', toggle);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
    box.querySelector('.cx-check').addEventListener('click', function () {
      if (box.dataset.checked) return;
      box.dataset.checked = '1';
      var hit = 0, extra = 0, k = 0, list = [];
      box.querySelectorAll('.cx-chunk').forEach(function (b) {
        var c = chunks[+b.dataset.i], on = b.getAttribute('aria-pressed') === 'true';
        if (c.tactic) {
          k += 1;
          b.insertAdjacentHTML('beforeend', '<sup class="cx-n">' + k + '</sup>');
          b.classList.add(on ? 'is-hit' : 'is-miss');
          if (on) hit += 1;
          list.push('<li class="' + (on ? 'hit' : 'miss') + '"><span class="cx-mark" aria-hidden="true">' + (on ? '✓' : '○') + '</span> <q>' + esc(c.text.trim()) + '</q> ' + fmt(c.tactic) + (on ? '' : ' <em>(missed)</em>') + '</li>');
        } else if (on) { extra += 1; b.classList.add('is-extra'); }
        b.setAttribute('aria-disabled', 'true'); b.removeAttribute('tabindex');
      });
      box.querySelector('.cx-result').innerHTML = '<p><strong>You found ' + hit + ' of ' + total + '.</strong>' +
        (extra ? ' You also flagged ' + extra + ' plain ' + (extra === 1 ? 'phrase' : 'phrases') + ' (shown with a dotted line). They may be fine, or worth a second look.' : '') + '</p><ol class="cx-tactics">' + list.join('') + '</ol>' +
        (p.meta.note ? '<p class="cx-note">' + fmt(p.meta.note) + '</p>' : '');
    });
    box.querySelector('.cx-reset').addEventListener('click', function () { spot(el, src); });
  }

  /* ---------- Diagrams ---------- */
  function caption(p) {
    return (p.meta.caption ? '<figcaption>' + fmt(p.meta.caption) + '</figcaption>' : '');
  }
  function head(p) { return p.meta.title ? '<p class="cx-label">' + fmt(p.meta.title) + '</p>' : ''; }
  var diagrams = {
    flow: function (p) {
      return head(p) + '<ol class="cx-flow' + (p.meta.dir === 'down' ? ' down' : '') + '">' + p.items.map(function (it, i) {
        return '<li><span class="cx-step">' + (i + 1) + '</span><strong>' + fmt(it[0]) + '</strong>' + (it[1] ? '<span>' + fmt(it[1]) + '</span>' : '') + '</li>';
      }).join('') + '</ol>' + (p.meta.loop ? '<p class="cx-loop"><span aria-hidden="true">↺</span> ' + fmt(p.meta.loop) + '</p>' : '') + caption(p);
    },
    bars: function (p) {
      var vals = p.items.map(function (it) { return parseFloat(it[1]); });
      var max = parseFloat(p.meta.max) || Math.max.apply(null, vals);
      return head(p) + '<div class="cx-bars' + (p.meta.shape === 'pyramid' ? ' pyramid' : '') + '" role="list">' + p.items.map(function (it, i) {
        var w = Math.max(0.6, vals[i] / max * 100);
        return '<div class="cx-bar" role="listitem" title="' + esc(it[0] + ': ' + (it[2] || it[1])) + '"><span class="cx-bar-label">' + fmt(it[0]) + '</span><span class="cx-bar-track"><i style="width:' + w + '%"></i></span><span class="cx-bar-val">' + fmt(it[2] || it[1]) + '</span></div>';
      }).join('') + '</div>' + caption(p);
    },
    compare: function (p) {
      return head(p) + '<div class="cx-compare"><div><p class="cx-col">' + fmt(p.meta.left || '') + '</p><ul>' +
        p.items.map(function (it) { return '<li>' + fmt(it[0]) + '</li>'; }).join('') + '</ul></div><div><p class="cx-col">' + fmt(p.meta.right || '') + '</p><ul>' +
        p.items.map(function (it) { return '<li>' + fmt(it[1] || '') + '</li>'; }).join('') + '</ul></div></div>' + caption(p);
    },
    spectrum: function (p) {
      return head(p) + '<div class="cx-spectrum"><div class="cx-ends"><span>' + fmt(p.meta.left || '') + '</span><span>' + fmt(p.meta.right || '') + '</span></div><div class="cx-line" aria-hidden="true"></div><ol>' +
        p.items.map(function (it) { return '<li><strong>' + fmt(it[0]) + '</strong>' + (it[1] ? '<span>' + fmt(it[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol></div>' + caption(p);
    },
    triangle: function (p) {
      var it = p.items, pts = [[300, 34], [70, 330], [530, 330]];
      var lab = function (i, x, y, anchor) {
        return '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" class="cx-tri-t">' + esc(it[i][0]) + '</text>';
      };
      var svg = '<svg viewBox="0 0 600 370" role="img" aria-label="' + esc(it.map(function (x) { return x[0]; }).join(', ')) + '">' +
        '<polygon points="' + pts.map(function (q) { return q.join(','); }).join(' ') + '" class="cx-tri"/>' +
        pts.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="9" class="cx-dot"/>'; }).join('') +
        lab(0, 300, 20, 'middle') + lab(1, 70, 360, 'middle') + lab(2, 530, 360, 'middle') +
        (p.meta.center ? '<text x="300" y="235" text-anchor="middle" class="cx-tri-c">' + esc(p.meta.center) + '</text>' : '') + '</svg>';
      return head(p) + '<div class="cx-tri-wrap">' + svg + '<dl>' + it.map(function (x) { return '<dt>' + fmt(x[0]) + '</dt><dd>' + fmt(x[1] || '') + '</dd>'; }).join('') + '</dl></div>' + caption(p);
    },
    matrix: function (p) {
      var x = (p.meta.x || '|').split('|'), y = (p.meta.y || '|').split('|');
      return head(p) + '<div class="cx-matrix"><span class="cx-ay">' + fmt(y[0].trim()) + ' → ' + fmt((y[1] || '').trim()) + '</span><div class="cx-cells">' +
        [2, 3, 0, 1].map(function (i) { var c = p.items[i] || ['']; return '<div><strong>' + fmt(c[0]) + '</strong>' + (c[1] ? '<span>' + fmt(c[1]) + '</span>' : '') + '</div>'; }).join('') +
        '</div><span class="cx-ax">' + fmt(x[0].trim()) + ' → ' + fmt((x[1] || '').trim()) + '</span></div>' + caption(p);
    }
  };
  function diagram(el, src) {
    var p = parse(src), f = diagrams[p.meta.type];
    if (!f) return;
    var fig = document.createElement('figure');
    fig.className = 'cx-fig cx-d-' + p.meta.type;
    fig.innerHTML = f(p);
    el.replaceChildren(fig);
  }

  /* ---------- Line chart (shared by widgets) ---------- */
  function lineChart(series, opt) {
    var W = 640, H = 300, L = 62, R = 112, T = 16, B = 40;
    var n = series[0].pts.length;
    var ymax = opt.ymax || Math.max.apply(null, series.map(function (s) { return Math.max.apply(null, s.pts); })) || 1;
    var ymin = opt.ymin === undefined ? 0 : opt.ymin;
    if (ymin > 0) ymin = 0;
    var x = function (i) { return L + i / (n - 1) * (W - L - R); };
    var y = function (v) { return T + (1 - (v - ymin) / (ymax - ymin)) * (H - T - B); };
    var raw = (ymax - ymin) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw || 1))), r = raw / mag;
    var step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
    ymin = Math.floor(ymin / step) * step; ymax = Math.ceil(ymax / step) * step;
    var g = '';
    for (var v = ymin; v <= ymax + step / 2; v += step) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="cx-grid"/>' +
        '<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="cx-tick">' + esc(opt.yfmt(v)) + '</text>';
    }
    var xt = '';
    [0, Math.round((n - 1) / 2), n - 1].forEach(function (i, k) {
      xt += '<text x="' + x(i) + '" y="' + (H - B + 18) + '" text-anchor="' + (k === 0 ? 'start' : k === 2 ? 'end' : 'middle') + '" class="cx-tick">' + esc(opt.xfmt(i)) + '</text>';
    });
    var zero = ymin < 0 ? '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(0) + '" y2="' + y(0) + '" class="cx-zero"/>' : '';
    var ends = series.map(function (s) { return { s: s, y: y(s.pts[n - 1]) }; }).sort(function (a, b) { return a.y - b.y; });
    for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 16) ends[k].y = ends[k - 1].y + 16;
    if (ends.length && ends[ends.length - 1].y > H - B) {
      ends[ends.length - 1].y = H - B;
      for (var q = ends.length - 2; q >= 0; q--) if (ends[q + 1].y - ends[q].y < 16) ends[q].y = ends[q + 1].y - 16;
    }
    var lines = series.map(function (s) {
      return '<polyline fill="none" stroke="var(' + s.color + ')" stroke-width="2" stroke-linejoin="round" points="' +
        s.pts.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ') + '"/>';
    }).join('') + ends.map(function (e) {
      return '<text x="' + (W - R + 8) + '" y="' + (e.y + 4) + '" class="cx-end">' + esc(e.s.name) + '</text>';
    }).join('');
    return '<div class="cx-chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.label) + '">' + g + zero + xt +
      '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 4) + '" text-anchor="middle" class="cx-axis">' + esc(opt.xlabel) + '</text>' + lines +
      '<line class="cx-cross" visibility="hidden" y1="' + T + '" y2="' + (H - B) + '" x1="-10" x2="-10"/>' +
      '<rect class="cx-hit" x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '"/></svg><div class="cx-tip" hidden></div></div>';
  }
  function hookChart(root, series, opt) {
    var svg = root.querySelector('.cx-chart svg'); if (!svg) return;
    var tip = root.querySelector('.cx-tip'), cross = svg.querySelector('.cx-cross'), hit = svg.querySelector('.cx-hit');
    var n = series[0].pts.length;
    var move = function (ev) {
      var r = svg.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width * 640;
      var i = Math.max(0, Math.min(n - 1, Math.round((px - 62) / (640 - 62 - 112) * (n - 1))));
      var xx = 62 + i / (n - 1) * (640 - 62 - 112);
      cross.setAttribute('x1', xx); cross.setAttribute('x2', xx); cross.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.innerHTML = '<strong>' + esc(opt.xfmt(i)) + '</strong>' + series.map(function (s) {
        return '<span><i style="background:var(' + s.color + ')"></i>' + esc(s.name) + ': ' + esc(opt.yfmt(s.pts[i])) + '</span>';
      }).join('');
      var left = (xx / 640) * r.width;
      tip.style.left = Math.min(r.width - 180, Math.max(0, left + 12)) + 'px';
    };
    hit.addEventListener('pointermove', move);
    hit.addEventListener('pointerleave', function () { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); });
  }

  /* ---------- Widgets ---------- */
  function control(c) {
    var id = nextId('in');
    return '<label class="cx-ctl" for="' + id + '"><span>' + esc(c.label) + '</span><input id="' + id + '" data-k="' + c.k + '" type="number" inputmode="decimal" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.value + '">' + (c.unit ? '<em>' + esc(c.unit) + '</em>' : '') + '</label>';
  }
  function widgetShell(el, title, how, controls, draw) {
    var box = document.createElement('div');
    box.className = 'cx-widget';
    box.innerHTML = '<p class="cx-label">Try it: ' + esc(title) + '</p>' + (how ? '<p class="cx-how">' + fmt(how) + '</p>' : '') +
      '<div class="cx-ctls">' + controls.map(control).join('') + '</div><div class="cx-out" aria-live="polite"></div>';
    el.replaceChildren(box);
    var read = function () {
      var v = {};
      box.querySelectorAll('input[data-k]').forEach(function (i) {
        var x = parseFloat(i.value), c = controls.filter(function (cc) { return cc.k === i.dataset.k; })[0];
        if (isNaN(x)) x = c.value;
        v[i.dataset.k] = Math.min(c.max, Math.max(c.min, x));
      });
      return v;
    };
    var run = function () { draw(box.querySelector('.cx-out'), read()); };
    box.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', run); });
    run();
  }
  var widgets = {
    compound: function (el) {
      widgetShell(el, 'what a promised return really means', 'Enter a return as it is advertised. The calculator compounds it over a year, the way an investment would if the gains stayed in.',
        [{ k: 'r', label: 'Promised return', min: 0, max: 100, step: 0.5, value: 3, unit: '% per period' },
         { k: 'p', label: 'Periods in a year', min: 1, max: 365, step: 1, value: 52, unit: '52 = weekly, 12 = monthly' },
         { k: 'a', label: 'Starting amount ($)', min: 1, max: 1e7, step: 100, value: 1000 }],
        function (out, v) {
          var yr = Math.pow(1 + v.r / 100, v.p);
          var end = v.a * yr;
          var pct = (yr - 1) * 100;
          out.innerHTML = '<p class="cx-big">' + (pct >= 1e15 ? 'Over 1,000 trillion' : pct >= 1e6 ? 'About ' + big(pct) : num(pct)) + '% a year</p>' +
            '<p>' + money(v.a) + ' would become <strong>' + (end >= 1e15 ? 'more than $1,000 trillion' : end >= 1e9 ? 'about ' + money(end) : money(end)) + '</strong> after one year' + (end >= 1e14 ? ', more money than exists in the world' : '') + '.</p>' +
            '<p class="cx-note">For scale: long-run US stock returns have averaged roughly 10% a year before inflation, with losing years along the way. A steady return far above that is a red flag in itself.</p>';
        });
    },
    ponzi: function (el) {
      widgetShell(el, 'run a Ponzi scheme', 'The fund earns nothing. Every payout comes from new deposits. Watch the gap between what investors are told they own and the cash that actually exists.',
        [{ k: 'r', label: 'Promised return', min: 0, max: 30, step: 0.5, value: 10, unit: '% a month' },
         { k: 'd', label: 'Starting deposits ($)', min: 1000, max: 1e8, step: 1000, value: 100000 },
         { k: 'n', label: 'New money each month ($)', min: 0, max: 1e8, step: 1000, value: 20000 },
         { k: 'g', label: 'Growth in new money', min: -20, max: 30, step: 1, value: 3, unit: '% a month' },
         { k: 'w', label: 'Investors withdraw', min: 0, max: 50, step: 0.5, value: 3, unit: '% of balance a month' },
         { k: 's', label: 'Operator takes', min: 0, max: 50, step: 1, value: 10, unit: '% of deposits' }],
        function (out, v) {
          var cash = v.d * (1 - v.s / 100), owed = v.d, inflow = v.n, months = 60, c = [cash], o = [owed], fail = -1;
          for (var m = 1; m <= months; m++) {
            owed = owed * (1 + v.r / 100);
            var pay = owed * v.w / 100;
            owed = owed - pay + inflow;
            cash = cash + inflow * (1 - v.s / 100) - pay;
            inflow = inflow * (1 + v.g / 100);
            if (cash < 0 && fail < 0) fail = m;
            c.push(cash); o.push(owed);
          }
          var series = [{ name: 'Told they own', color: '--cx-2', pts: o }, { name: 'Cash on hand', color: '--cx-1', pts: c }];
          var opt = { label: 'Promised balances versus cash over 60 months', xlabel: 'Month', xfmt: function (i) { return 'Month ' + i; },
            yfmt: moneyShort, ymin: Math.min(0, Math.min.apply(null, c)) };
          out.innerHTML = '<p class="cx-big">' + (fail > 0 ? 'Out of cash in month ' + fail : 'Still paying at month 60') + '</p>' +
            '<p>' + (fail > 0 ? 'At that point investors are told they own ' + money(o[fail]) + '.' : 'Investors are told they own ' + money(o[months]) + ', and there is ' + money(c[months]) + ' in cash. The gap is ' + money(o[months] - c[months]) + '.') +
            ' Below $0 on the chart, the scheme can\'t pay what investors ask for. Try setting new money growth to 0 or below, the way it goes when trust breaks.</p>' + lineChart(series, opt);
          hookChart(out, series, opt);
        });
    },
    pyramid: function (el) {
      widgetShell(el, 'how fast a pyramid runs out of people', 'Each member must recruit this many people to get their money back.',
        [{ k: 'k', label: 'Recruits per member', min: 2, max: 12, step: 1, value: 6, unit: 'people' }],
        function (out, v) {
          var rows = '', total = 0, level = 1, need = 1, usL = 0, worldL = 0;
          while (level < 60) {
            total += need;
            if (!usL && total > 340e6) usL = level;
            if (!worldL && total > 8.2e9) { worldL = level; }
            if (level <= 3 || level % 2 === 0 || worldL === level) rows += '<tr><td>' + level + '</td><td>' + big(need) + '</td><td>' + big(total) + '</td></tr>';
            if (worldL) break;
            level += 1; need *= v.k;
          }
          out.innerHTML = '<p class="cx-big">By level ' + worldL + ', it needs more people than live on Earth</p>' +
            '<p>The scheme passes the whole US population (about 340 million) by level ' + usL + '. Because each level is ' + v.k + ' times bigger than the one above, about ' + num((v.k - 1) / v.k * 100) + '% of members are on the bottom level at any moment, and the bottom level is the one that can\'t recruit.</p>' +
            '<table><thead><tr><th>Level</th><th>New members needed</th><th>Everyone so far</th></tr></thead><tbody>' + rows + '</tbody></table>';
        });
    },
    breakeven: function (el) {
      widgetShell(el, 'the MLM break-even check', 'Put in one distributor\'s real monthly numbers. Count every cost, including products bought to stay "active".',
        [{ k: 'sales', label: 'Retail sales to outside customers', min: 0, max: 1e6, step: 10, value: 300, unit: '$ a month' },
         { k: 'margin', label: 'Margin on those sales', min: 0, max: 100, step: 1, value: 25, unit: '%' },
         { k: 'comm', label: 'Downline commissions', min: 0, max: 1e6, step: 5, value: 40, unit: '$ a month' },
         { k: 'buy', label: 'Required purchases', min: 0, max: 1e5, step: 5, value: 100, unit: '$ a month' },
         { k: 'fees', label: 'Fees, website, samples', min: 0, max: 1e5, step: 5, value: 20, unit: '$ a month' },
         { k: 'events', label: 'Events and travel', min: 0, max: 1e5, step: 5, value: 50, unit: '$ a month' },
         { k: 'hours', label: 'Hours worked', min: 0, max: 400, step: 1, value: 20, unit: 'a month' }],
        function (out, v) {
          var inc = v.sales * v.margin / 100 + v.comm, cost = v.buy + v.fees + v.events, net = inc - cost;
          out.innerHTML = '<p class="cx-big">' + (net >= 0 ? 'Makes ' : 'Loses ') + money(Math.abs(net)) + ' a month</p>' +
            '<p>Income ' + money(inc) + ', costs ' + money(cost) + '. That is ' + money(net * 12) + ' a year' + (v.hours > 0 ? ', or ' + (net / v.hours < 0 ? '−' : '') + '$' + num(Math.abs(net / v.hours), 2) + ' an hour' : '') + '.</p>' +
            '<p class="cx-note">An income statement that skips costs would show this person "earning" ' + money(inc) + ' a month. The FTC\'s 2024 review found that none of the income statements it examined subtracted all expenses.</p>';
        });
    },
    bayes: function (el) {
      widgetShell(el, 'how much does this clue prove?', 'Start with how rare the real thing is. Then say how often the clue shows up when it is real, and when it is fake.',
        [{ k: 'base', label: 'One in how many is real?', min: 1, max: 1e7, step: 1, value: 10000, unit: '1 in …' },
         { k: 'hit', label: 'Real ones that show the clue', min: 0, max: 100, step: 1, value: 100, unit: '%' },
         { k: 'fa', label: 'Fakes that show the clue', min: 0, max: 100, step: 1, value: 50, unit: '%' }],
        function (out, v) {
          var N = Math.max(1000, v.base * 10), real = N / v.base, fake = N - real;
          var tp = real * v.hit / 100, fp = fake * v.fa / 100, post = tp + fp > 0 ? tp / (tp + fp) : 0;
          var lr = v.fa > 0 ? (v.hit / v.fa) : Infinity, d1 = function (x) { return num(x, x > 0 && x < 10 ? 1 : 0); };
          if (tp + fp === 0) {
            out.innerHTML = '<p class="cx-big">No message shows this clue</p><p>With both rates at 0%, the clue never appears, so it can\'t tell you anything. Raise one of them.</p>';
            return;
          }
          out.innerHTML = '<p class="cx-big">' + (post === 0 ? 'None of the messages with the clue are real' : post >= 0.1 ? num(post * 100, 1) + '% of messages with the clue are real' : '1 in ' + num(1 / post) + ' messages with the clue is real') + '</p>' +
            '<p>Picture ' + num(N) + ' messages: ' + d1(real) + ' real, ' + num(fake) + ' fake. The clue shows up in ' + d1(tp) + ' real ones and ' + d1(fp) + ' fakes.</p>' +
            '<div class="cx-split" aria-hidden="true"><i class="tp" style="width:' + Math.max(post * 100, 0.6) + '%"></i><i class="fp" style="width:' + (100 - post * 100) + '%"></i></div>' +
            '<p class="cx-legend"><span><i class="tp"></i>Real, with clue</span><span><i class="fp"></i>Fake, with clue</span></p>' +
            '<p class="cx-note">' + (lr === Infinity ? 'The clue is only ever seen in real ones, so it rules fakes out.' : lr < 1 ? 'The clue is more common in fakes than in real messages, so seeing it points toward a fake.' : 'The clue is ' + num(lr, 1) + ' times as likely in a real message as in a fake. Below about 2, it barely moves the odds.') + '</p>';
        });
    },
    sir: function (el) {
      widgetShell(el, 'watch a money story spread', 'A town of 10,000 people. Spreading power (β) is how many people one believer would convert per day; the quitting rate (γ) is the share of believers who stop each day. Prebunking moves people out of reach before day 0.',
        [{ k: 'b', label: 'Spreading power β', min: 0, max: 2, step: 0.05, value: 0.4, unit: 'per day' },
         { k: 'g', label: 'Quitting rate γ', min: 0.01, max: 1, step: 0.01, value: 0.1, unit: 'per day' },
         { k: 'i', label: 'Believers on day 0', min: 1, max: 5000, step: 1, value: 100, unit: 'people' },
         { k: 'v', label: 'Prebunked before day 0', min: 0, max: 95, step: 5, value: 0, unit: '%' }],
        function (out, v) {
          var N = 10000, I = v.i, R = (N - I) * v.v / 100, S = N - I - R, days = 120;
          var s = [S], ii = [I], r = [R], peak = I, peakDay = 0;
          for (var d = 1; d <= days; d++) {
            var nb = Math.min(S, v.b * S * I / N), rec = v.g * I;
            S -= nb; I += nb - rec; R += rec;
            s.push(S); ii.push(I); r.push(R);
            if (I > peak) { peak = I; peakDay = d; }
          }
          var ever = N - S - (N - v.i) * v.v / 100;
          var series = [{ name: 'Not yet', color: '--cx-1', pts: s }, { name: 'Spreading', color: '--cx-2', pts: ii }, { name: 'Stopped', color: '--cx-3', pts: r }];
          var opt = { label: 'Susceptible, spreading and stopped over 120 days', xlabel: 'Day', ymax: N, xfmt: function (i) { return 'Day ' + i; }, yfmt: function (y) { return num(y); } };
          var r0 = v.b / v.g, reff = r0 * (1 - v.v / 100) * (N - v.i) / N;
          out.innerHTML = '<p class="cx-big">R₀ = ' + num(r0, 1) + (v.v ? ', effective ' + num(reff, 1) : '') + '</p>' +
            '<p>' + (peakDay === 0 ? 'The story never grows: believers quit faster than they convert people.' : 'Spreading peaks on day ' + peakDay + ' at ' + num(peak) + ' people.') + ' In all, ' + num(ever) + (Math.round(ever) === 1 ? ' person believes' : ' people believe') + ' it at some point.</p>' +
            lineChart(series, opt) + '<details class="cx-table"><summary>Show the numbers</summary><table><thead><tr><th>Day</th><th>Not yet</th><th>Spreading</th><th>Stopped</th></tr></thead><tbody>' +
            [0, 10, 20, 30, 40, 60, 80, 100, 120].map(function (d) { return '<tr><td>' + d + '</td><td>' + num(s[d]) + '</td><td>' + num(ii[d]) + '</td><td>' + num(r[d]) + '</td></tr>'; }).join('') + '</tbody></table></details>';
          hookChart(out, series, opt);
        });
    },
    threshold: function (el) {
      var box = document.createElement('div');
      box.className = 'cx-widget';
      var th = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      var draw = function () {
        var joined = 0, changed = true, on = th.map(function () { return false; });
        while (changed) {
          changed = false;
          th.forEach(function (t, i) { if (!on[i] && t <= joined) { on[i] = true; changed = true; } });
          joined = on.filter(Boolean).length;
        }
        box.querySelector('.cx-people').innerHTML = th.map(function (t, i) {
          return '<button type="button" class="cx-person' + (on[i] ? ' on' : '') + '" data-i="' + i + '" aria-label="Person ' + (i + 1) + ', threshold ' + t + (on[i] ? ', joined' : ', did not join') + '"><b>' + t + '</b><span>' + (on[i] ? 'joined' : 'waits') + '</span></button>';
        }).join('');
        box.querySelector('.cx-out').innerHTML = '<p class="cx-big">' + joined + ' of 10 join</p>';
        box.querySelectorAll('.cx-person').forEach(function (b) {
          b.addEventListener('click', function () { var i = +b.dataset.i; th[i] = (th[i] + 1) % 10; draw(); });
        });
      };
      box.innerHTML = '<p class="cx-label">Try it: a threshold cascade</p><p class="cx-how">Each number is how many others must join before that person will. Tap a person to raise their threshold by one. Start by tapping the person with threshold 1.</p><div class="cx-people"></div><div class="cx-out" aria-live="polite"></div><button type="button" class="cx-btn cx-ghost">Reset</button>';
      el.replaceChildren(box);
      box.querySelector('.cx-ghost').addEventListener('click', function () { th = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; draw(); });
      draw();
    }
  };
  function widget(el, src) {
    var name = src.trim().split(/\s+/)[0];
    if (widgets[name]) widgets[name](el);
  }

  /* ---------- Workbook writing space ---------- */
  function workbookSpace(el) {
    var id = el.dataset.wb, lines = +el.dataset.lines || 6, key = 'pc-wb:' + id;
    var item = el.closest('.wb-item'), h = item && item.querySelector('h4');
    var saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch (e) {}
    el.innerHTML = '<label class="cx-sr" for="' + id + '-t">Your answer: ' + esc(h ? h.textContent : '') + '</label>' +
      '<textarea id="' + id + '-t" rows="' + Math.min(lines, 8) + '" placeholder="Write here, or print this page and write by hand."></textarea>' +
      '<div class="wb-print" aria-hidden="true"><div class="wb-typed"></div>' + new Array(lines + 1).join('<div class="wb-ln"></div>') + '</div>';
    var ta = el.querySelector('textarea'), pr = el.querySelector('.wb-typed');
    ta.value = saved; pr.textContent = saved;
    ta.addEventListener('input', function () {
      pr.textContent = ta.value;
      try { if (ta.value) localStorage.setItem(key, ta.value); else localStorage.removeItem(key); } catch (e) {}
    });
  }

  /* ---------- Progress: lessons marked complete, kept in this browser ----------
     <div data-progress data-ids="1.1,1.2" data-label="Your progress" [data-hrefs="a,b"] [data-size="sm"]>
     <button data-done-toggle="1.1">   <span data-done-mark="1.1" hidden>   */
  var DONE_KEY = 'pc-done';
  function doneGet() {
    try { var v = JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    catch (e) { return {}; }
  }
  function doneSet(id, on) {
    var d = doneGet();
    if (on) d[id] = Date.now(); else delete d[id];
    try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) {}
    refreshProgress();
  }
  function refreshProgress(root) {
    var d = doneGet(), r = root || document;
    r.querySelectorAll('[data-progress]').forEach(function (el) {
      var ids = (el.dataset.ids || '').split(',').filter(Boolean);
      var hrefs = (el.dataset.hrefs || '').split(',');
      var label = el.dataset.label || 'Your progress';
      if (!el.dataset.ready) {
        el.dataset.ready = '1';
        el.classList.add('cx-prog');
        if (el.dataset.size === 'sm') el.classList.add('cx-prog-sm');
        el.innerHTML = '<p class="cx-prog-head"><span class="cx-prog-label">' + esc(label) + '</span><span class="cx-prog-count"></span></p>' +
          '<div class="cx-prog-bar" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + ids.length + '"><i></i></div>' +
          (el.dataset.hrefs ? '<a class="cx-prog-next" hidden></a>' : '');
      }
      var n = ids.filter(function (id) { return d[id]; }).length, pct = ids.length ? n / ids.length * 100 : 0;
      var txt = n === ids.length && n ? 'All ' + n + ' complete' : n + ' of ' + ids.length + ' complete';
      el.querySelector('.cx-prog-count').textContent = txt;
      var bar = el.querySelector('.cx-prog-bar');
      bar.setAttribute('aria-valuenow', n); bar.setAttribute('aria-valuetext', txt);
      bar.querySelector('i').style.width = pct + '%';
      el.classList.toggle('is-complete', n === ids.length && n > 0);
      var a = el.querySelector('.cx-prog-next');
      if (a) {
        var k = -1;
        ids.forEach(function (id, i) { if (k < 0 && !d[id]) k = i; });
        if (k < 0 || !hrefs[k]) a.hidden = true;
        else { a.hidden = false; a.href = hrefs[k]; a.textContent = (n ? 'Continue with lesson ' : 'Start with lesson ') + ids[k] + ' →'; }
      }
    });
    r.querySelectorAll('[data-done-toggle]').forEach(function (b) {
      var on = !!d[b.dataset.doneToggle];
      b.classList.toggle('is-done', on);
      b.innerHTML = on ? '<span class="cx-tick" aria-hidden="true">✓</span>Lesson complete' : 'Mark lesson complete';
      b.title = on ? 'Marked complete. Press again to undo.' : '';
    });
    r.querySelectorAll('[data-done-mark]').forEach(function (m) { m.hidden = !d[m.dataset.doneMark]; });
  }
  window.addEventListener('storage', function (e) { if (e.key === DONE_KEY) refreshProgress(); });

  var kinds = { quiz: quiz, spot: spot, diagram: diagram, widget: widget };
  function enhance(root) {
    (root || document).querySelectorAll('[data-done-toggle]:not([data-ready])').forEach(function (b) {
      b.dataset.ready = '1';
      b.addEventListener('click', function () { doneSet(b.dataset.doneToggle, !doneGet()[b.dataset.doneToggle]); });
    });
    refreshProgress(root);
    (root || document).querySelectorAll('.wb-space:not([data-ready])').forEach(function (el) {
      el.dataset.ready = '1';
      try { workbookSpace(el); } catch (e) { if (window.console) console.error('course-interactive', e); }
    });
    (root || document).querySelectorAll('.cx[data-kind]:not([data-ready])').forEach(function (el) {
      var src = el.querySelector('.cx-src');
      var f = kinds[el.dataset.kind];
      if (!src || !f) return;
      el.dataset.ready = '1';
      try { f(el, src.textContent); } catch (e) { el.removeAttribute('data-ready'); if (window.console) console.error('course-interactive', e); }
    });
  }
  window.CourseInteractive = { enhance: enhance, progress: { get: doneGet, set: doneSet, refresh: refreshProgress } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { enhance(); });
  else enhance();
})();
