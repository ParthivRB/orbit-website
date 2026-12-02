(function () {
  'use strict';

  /* ---------- download links ---------- */
  var url = (window.ORBIT_DOWNLOAD_URL || '').trim();
  document.querySelectorAll('[data-download]').forEach(function (a) {
    if (url) { a.href = url; a.rel = 'noopener'; }
  });
  if (!url) {
    var soon = document.querySelector('[data-soon]');
    if (soon) soon.hidden = false;
  }

  /* ---------- sample data (from the design) ---------- */
  var done = { c: true };
  var RAW = [
    { id: 'a', title: 'Finish Q1 budget draft', est: '1h 30m', mins: 90, tag: 'Work', d: '#7FA7D9', g: 0 },
    { id: 'b', title: 'Run', est: '45m', mins: 45, tag: 'Health', d: '#8CC79A', g: 0 },
    { id: 'c', title: 'Call the landlord', est: '15m', mins: 15, tag: 'Home', d: '#B79CE0', g: 1 },
    { id: 'd', title: 'Pick up dry cleaning', est: '20m', mins: 20, tag: 'Errands', d: '#E3A07C', g: 1 },
    { id: 'e', title: 'Send invoice to Dana', est: '10m', mins: 10, tag: 'Work', d: '#7FA7D9', g: 1 }
  ];
  var GROUPS = ['Must do', 'If there is time'];
  var WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
  var EV_MINS = 165;

  function el(tag, cls, style, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (style) n.style.cssText = style;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgCheck(color, size) {
    var s = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color +
      '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
    return s;
  }
  function fmt(x) {
    var h = Math.floor(x / 60), m = x % 60;
    return ((h ? h + 'h ' : '') + (m ? m + 'm' : '')).trim() || '0m';
  }
  function toggle(id, where) {
    done[id] = !done[id];
    render();
    var again = document.querySelector('#' + where + ' [data-id="' + id + '"]');
    if (again) again.focus();
  }

  /* ---------- static pieces: schedule + month ---------- */
  function sched(container, scale, withTime) {
    var hours = [['9','am'],['10','am'],['11','am'],['12','pm'],['1','pm'],['2','pm'],['3','pm'],['4','pm'],['5','pm']];
    hours.forEach(function (x, i) {
      var row = el('div', 'hour', 'top:' + (i * scale) + 'px');
      var t = el('span', 'hour-t', null, x[0]);
      t.appendChild(el('small', null, null, ' ' + x[1]));
      row.appendChild(t);
      row.appendChild(el('span', 'hour-line'));
      container.appendChild(row);
    });
    [[0, 90, 'Finish Q1 budget draft', '9:00', '#7FA7D9'],
     [120, 30, 'Team standup', '11:00', '#A9B4B9'],
     [180, 60, 'Lunch with Rohan', '12:00', '#E3A07C'],
     [330, 45, 'Design review', '2:30', '#A9B4B9'],
     [420, 30, 'Call with Sam', '4:00', '#B79CE0'],
     [450, 30, 'Run', '4:30', '#8CC79A']].forEach(function (b, bi) {
      var blk = el('div', null,
        'position:absolute;left:52px;right:0;top:' + (Math.round(b[0] * scale / 60) + 1) + 'px;height:' + (Math.round(b[1] * scale / 60) - 3) +
        'px;padding:4px 9px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;overflow:hidden;font-size:11px;color:#EEF3F4;background:' +
        b[4] + '26;border-left:2px solid ' + b[4]);
      blk.appendChild(el('span', null, 'font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis', b[2]));
      blk.className = 'blk';
      blk.style.setProperty('--i', bi);
      if (withTime) blk.appendChild(el('span', null, 'opacity:.65;white-space:nowrap', b[3]));
      container.appendChild(blk);
    });
  }
  sched(document.getElementById('hero-sched'), 46, true);
  document.getElementById('hero-sched').appendChild(el('div', 'now'));
  sched(document.getElementById('duo-sched'), 46, false);
  document.getElementById('duo-sched').appendChild(el('div', 'now'));

  (function month() {
    var P = { sage: '#7E9A8F', cyan: '#4FA9C4', coral: '#CF6E66', purple: '#8E79C4', mustard: '#BFA24E', taupe: '#9C8274', red: '#C9484F' };
    function pill(t, time, col, past) { return { t: t, time: time, col: col, past: past }; }
    var ev = {
      n29: [pill('Groceries', '', P.taupe, 1), pill('Call Mom', '', P.coral, 1)],
      n30: [pill('Pay rent', '', P.mustard, 1), pill('Q1 kickoff', '10:00 AM', P.purple, 1), pill('Gym', '', P.sage, 1)],
      '1': [pill('Finish Q1 budget draft', '', P.sage), pill('Lunch with Rohan', '12 PM', P.taupe), pill('Design review', '2:30 PM', P.cyan)],
      '2': [pill('Weekly reflection', '', P.mustard)],
      '3': [pill('Dentist', '9:00 AM', P.coral), pill('Run', '', P.sage)],
      '4': [pill('Team offsite', '', P.purple)],
      '5': [pill('Farmers market', '', P.sage)],
      '6': [pill('Plan the week', '', P.mustard), pill('Laundry', '', P.taupe)],
      '7': [pill('Design sync', '2:00 PM', P.cyan)],
      '8': [pill('Run', '', P.sage)],
      '9': [pill('Quarterly review', '2:00 PM', P.purple), pill('Weekly reflection', '', P.mustard)],
      '10': [pill('Dana’s birthday', '', P.coral)],
      '11': [pill('Invoice due', '', P.red), pill('Pack', '', P.taupe)],
      '12': [pill('Book club', '6:00 PM', P.purple)],
      '20': [pill('Unpack', '', P.taupe)],
      '21': [pill('Design sync', '2:00 PM', P.cyan)],
      '22': [pill('Holiday party', '7:00 PM', P.coral)],
      '24': [pill('Christmas Eve', '', P.red)],
      '25': [pill('Christmas', '', P.red)]
    };
    var rows = [
      [['n29','29'],['n30','30'],['1','Dec 1'],['2','2'],['3','3'],['4','4'],['5','5']],
      [['6','6'],['7','7'],['8','8'],['9','9'],['10','10'],['11','11'],['12','12']],
      [['13','13'],['14','14'],['15','15'],['16','16'],['17','17'],['18','18'],['19','19']],
      [['20','20'],['21','21'],['22','22'],['23','23'],['24','24'],['25','25'],['26','26']]
    ];
    var m = document.getElementById('month');
    rows.forEach(function (row, ri) {
      var w = el('div', 'mweek mr' + ri);
      row.forEach(function (d, di) {
        var cell = el('div', null, 'display:flex;flex-direction:column;gap:3px;padding:6px 4px 4px;min-width:0;overflow:hidden' + (di ? ';border-left:1px solid #232D33' : ''));
        cell.appendChild(el('span', null, 'font-size:12px;font-weight:600;padding:0 4px 3px;color:' +
          (d[0] === '1' ? '#FFFFFF' : (ri === 0 && di < 2 ? '#76848A' : '#DDE4E7')), d[1]));
        (ev[d[0]] || []).forEach(function (p) {
          var s = el('span', null, 'display:flex;align-items:center;gap:6px;height:19px;padding:0 7px;border-radius:5px;font-size:10.5px;font-weight:500;white-space:nowrap;overflow:hidden;background:' +
            (p.past ? p.col + '40' : p.col) + ';color:' + (p.past ? '#9AA6AB' : '#FFFFFF') + (p.past ? ';text-decoration:line-through' : ''));
          s.appendChild(el('span', null, 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis', p.t));
          if (p.time) s.appendChild(el('span', null, 'opacity:.8', p.time));
          cell.appendChild(s);
        });
        w.appendChild(cell);
      });
      if (ri === 2) {
        w.appendChild(el('span', null, 'position:absolute;left:4px;right:4px;top:30px;height:19px;display:flex;align-items:center;padding:0 9px;border-radius:5px;font-size:10.5px;font-weight:500;color:#fff;background:' + P.red, 'Lisbon trip'));
      }
      m.appendChild(w);
    });
  })();

  (function habits() {
    var box = document.getElementById('habits');
    [['Run', [1,0,1,1,0,0,0]], ['Read 20 pages', [1,1,1,1,0,0,0]], ['Water plants', [1,0,0,1,0,0,0]]].forEach(function (h) {
      var r = el('div', 'habit');
      r.setAttribute('aria-label', h[0] + ': done ' + h[1].filter(Boolean).length + ' of the last 7 days');
      r.appendChild(el('span', null, null, h[0]));
      h[1].forEach(function (on) { r.appendChild(el('i', on ? 'on' : '')); });
      box.appendChild(r);
    });
  })();

  /* ---------- interactive: tasks ---------- */
  function render() {
    var left = 0;
    RAW.forEach(function (t) { if (!done[t.id]) left += t.mins; });

    var planned = Math.min(8, Math.round((EV_MINS + left) / 60));
    var open = 8 - planned;
    var hl1 = WORDS[planned] + ' hour' + (planned === 1 ? '' : 's') + ' planned,';
    var hl2 = (open === 0 ? 'none' : WORDS[open].toLowerCase()) + ' left open.';
    document.querySelectorAll('[data-hl1]').forEach(function (n) { n.textContent = hl1; });
    document.querySelectorAll('[data-hl2]').forEach(function (n) { n.textContent = hl2; });
    document.querySelector('[data-left]').textContent = left === 0 ? 'All done' : fmt(left) + ' left';

    // hero groups (interactive)
    var hg = document.getElementById('hero-groups');
    hg.textContent = '';
    // duo groups (display only)
    var dg = document.getElementById('duo-groups');
    dg.textContent = '';
    var rowIndex = 0;
    GROUPS.forEach(function (name, gi) {
      var tasks = RAW.filter(function (t) { return t.g === gi; });
      var g = el('div', 'grp');
      var head = el('div', 'sec-head');
      head.appendChild(el('span', 'serif-i', null, name));
      head.appendChild(el('span', 'grp-count', null, String(tasks.length)));
      g.appendChild(head);

      var dgr = el('div', 'grp');
      dgr.appendChild(el('span', 'duo-grp-name', null, name));

      tasks.forEach(function (t) {
        var isDone = !!done[t.id];
        var row = el('div', 'trow');
        var b = el('button', 'check');
        b.type = 'button';
        b.setAttribute('aria-label', (isDone ? 'Mark not done: ' : 'Mark done: ') + t.title);
        b.setAttribute('aria-pressed', isDone);
        var c = el('span', null, 'width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
          (isDone ? 'background:#EEF3F4;border:1.5px solid #EEF3F4' : 'border:1.5px solid #C9D2D6'));
        if (isDone) c.innerHTML = svgCheck('#141C21', 10);
        b.appendChild(c);
        b.dataset.id = t.id;
        b.addEventListener('click', function () { toggle(t.id, 'hero-groups'); });
        row.appendChild(b);
        var main = el('div', 'trow-main');
        main.appendChild(el('span', null, 'font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
          (isDone ? 'color:#76848A;text-decoration:line-through' : 'color:#EEF3F4'), t.title));
        var tag = el('span', 'trow-tag');
        tag.appendChild(el('span', null, 'width:6px;height:6px;border-radius:50%;background:' + t.d));
        tag.appendChild(document.createTextNode(t.tag));
        main.appendChild(tag);
        row.appendChild(main);
        row.appendChild(el('span', 'trow-est', null, t.est));
        g.appendChild(row);

        var dr = el('div', 'drow');
        dr.style.setProperty('--i', rowIndex++);
        dr.appendChild(el('span', null, 'flex:0 0 auto;width:16px;height:16px;border-radius:50%;' +
          (isDone ? 'background:#EEF3F4;border:1.5px solid #EEF3F4' : 'border:1.5px solid #C9D2D6')));
        dr.appendChild(el('span', 'drow-t', isDone ? 'color:#76848A;text-decoration:line-through' : null, t.title));
        dr.appendChild(el('span', null, 'flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:' + t.d));
        dgr.appendChild(dr);
      });
      hg.appendChild(g);
      dg.appendChild(dgr);
    });

    // tile list (interactive)
    var tl = document.getElementById('tile-tasks');
    tl.textContent = '';
    RAW.forEach(function (t) {
      var isDone = !!done[t.id];
      var row = el('div', 'lrow');
      var b = el('button', 'check');
      b.type = 'button';
      b.setAttribute('aria-label', (isDone ? 'Mark not done: ' : 'Mark done: ') + t.title);
      b.setAttribute('aria-pressed', isDone);
      var c = el('span', null, 'width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:background .2s,border-color .2s;' +
        (isDone ? 'background:#C8461A;border:1.5px solid #C8461A' : 'border:1.5px solid #8E8E93'));
      if (isDone) c.innerHTML = svgCheck('#FFFFFF', 11);
      b.appendChild(c);
      b.dataset.id = t.id;
      b.addEventListener('click', function () { toggle(t.id, 'tile-tasks'); });
      row.appendChild(b);
      row.appendChild(el('span', null, 'flex:1;min-width:0;font-size:16px;' + (isDone ? 'color:#8E8E93;text-decoration:line-through' : ''), t.title));
      row.appendChild(el('span', 'lrow-est', null, t.est));
      tl.appendChild(row);
    });
  }
  render();
})();
