const SUITS = [
  { c: 'S', s: '\u2660', red: false },
  { c: 'H', s: '\u2665', red: true },
  { c: 'D', s: '\u2666', red: true },
  { c: 'C', s: '\u2663', red: false }
];
const RANKS = [
  { v: 14, l: 'A', n: 'Ace', p: 'Aces' }, { v: 13, l: 'K', n: 'King', p: 'Kings' },
  { v: 12, l: 'Q', n: 'Queen', p: 'Queens' }, { v: 11, l: 'J', n: 'Jack', p: 'Jacks' },
  { v: 10, l: '10', n: 'Ten', p: 'Tens' }, { v: 9, l: '9', n: 'Nine', p: 'Nines' },
  { v: 8, l: '8', n: 'Eight', p: 'Eights' }, { v: 7, l: '7', n: 'Seven', p: 'Sevens' },
  { v: 6, l: '6', n: 'Six', p: 'Sixes' }, { v: 5, l: '5', n: 'Five', p: 'Fives' },
  { v: 4, l: '4', n: 'Four', p: 'Fours' }, { v: 3, l: '3', n: 'Three', p: 'Threes' },
  { v: 2, l: '2', n: 'Two', p: 'Twos' }
];
const TIERS = [
  { t: 9, rank: '#1', name: 'Royal Flush', desc: 'A-K-Q-J-10 of the same suit.', ex: '14S,13S,12S,11S,10S' },
  { t: 8, rank: '#2', name: 'Straight Flush', desc: 'Five consecutive cards of the same suit.', ex: '9H,8H,7H,6H,5H' },
  { t: 7, rank: '#3', name: 'Four of a Kind', desc: 'Four cards of the same rank.', ex: '11S,11H,11D,11C,14S' },
  { t: 6, rank: '#4', name: 'Full House', desc: 'Three of a kind plus a pair.', ex: '13S,13H,13D,9C,9S' },
  { t: 5, rank: '#5', name: 'Flush', desc: 'Any five cards of the same suit.', ex: '14D,11D,8D,6D,3D' },
  { t: 4, rank: '#6', name: 'Straight', desc: 'Five consecutive cards of mixed suits.', ex: '10S,9H,8D,7C,6S' },
  { t: 3, rank: '#7', name: 'Three of a Kind', desc: 'Three cards of the same rank.', ex: '7S,7H,7D,14C,10S' },
  { t: 2, rank: '#8', name: 'Two Pair', desc: 'Two different pairs.', ex: '12S,12H,5D,5C,14S' },
  { t: 1, rank: '#9', name: 'One Pair', desc: 'Two cards of the same rank.', ex: '10S,10H,14D,9C,4S' }
];

let hand = new Array();
const getRank = v => RANKS.find(r => r.v === v);
const getSuit = c => SUITS.find(s => s.c === c);
const pickDistinct = (ex, cnt) => RANKS.map(r => r.v).filter(v => !ex.includes(v)).slice(0, cnt);

function loadExample(str) {
  hand = str.split(',').map(code => {
    const c = code.slice(-1), v = Number(code.slice(0, -1));
    return { id: v + c, v, c };
  });
  render();
}

function buildMiniRow(str) {
  const row = document.createElement('div');
  row.className = 'example-cards';
  row.onclick = () => loadExample(str);
  str.split(',').forEach(code => {
    const s = getSuit(code.slice(-1)), r = getRank(Number(code.slice(0, -1)));
    const card = document.createElement('div');
    card.className = 'ex-card' + (s.red ? ' red' : '');
    card.textContent = r.l + s.s;
    row.appendChild(card);
  });
  return row;
}

function buildThreatItem(title, tag, desc, str) {
  const li = document.createElement('li');
  li.innerHTML = '<div class="threat-top"><strong>' + title + '</strong><span class="tier-tag">' + tag + '</span></div>' + desc;
  if (str) li.appendChild(buildMiniRow(str));
  return li;
}

function evaluate(cards) {
  const sorted = cards.slice().sort((a, b) => b.v - a.v), vals = sorted.map(x => x.v);
  const flush = sorted.every(x => x.c === sorted[0].c), uniq = Array.from(new Set(vals));
  let straight = false, high = 0;
  if (uniq.length === 5) {
    if (vals[0] - vals[4] === 4) { straight = true; high = vals[0]; }
    else if (vals.join(',') === '14,5,4,3,2') { straight = true; high = 5; }
  }
  const map = {};
  vals.forEach(v => { map[v] = (map[v] || 0) + 1; });
  const grp = Object.keys(map).map(k => ({ v: Number(k), cnt: map[k] })).sort((a, b) => (b.cnt - a.cnt) || (b.v - a.v));

  if (flush && straight && high === 14) return { t: 9, rank: '#1', name: 'Royal Flush', info: 'Ace-high Straight Flush', same: '', ex: '' };
  if (flush && straight) {
    const n = high + 1;
    return { t: 8, rank: '#2', name: 'Straight Flush', info: getRank(high).n + '-high', same: high < 13 ? 'Higher Straight Flush:' : '', ex: high < 13 ? new Array(n, n - 1, n - 2, n - 3, n - 4).map(x => x + 'S').join(',') : '' };
  }
  if (grp[0].cnt === 4) {
    const n = grp[0].v + 1, k = pickDistinct(new Array(n), 1)[0];
    return { t: 7, rank: '#3', name: 'Four of a Kind', info: 'Four ' + getRank(grp[0].v).p, same: grp[0].v < 14 ? 'Higher Four of a Kind:' : '', ex: grp[0].v < 14 ? n + 'S,' + n + 'H,' + n + 'D,' + n + 'C,' + k + 'S' : '' };
  }
  if (grp[0].cnt === 3 && grp[1].cnt === 2) {
    const up = grp[0].v < 14, n = up ? grp[0].v + 1 : 14, p = up ? pickDistinct(new Array(n), 1)[0] : Math.min(13, grp[1].v + 1), ok = up || grp[1].v < 13;
    return { t: 6, rank: '#4', name: 'Full House', info: getRank(grp[0].v).p + ' full of ' + getRank(grp[1].v).p, same: ok ? 'Higher trips or higher pair:' : '', ex: ok ? n + 'S,' + n + 'H,' + n + 'D,' + p + 'C,' + p + 'S' : '' };
  }
  if (flush) {
    const up = vals[0] < 14, n = up ? vals[0] + 1 : 14, k = pickDistinct(new Array(n), 4), ok = up || vals[1] < 13;
    return { t: 5, rank: '#5', name: 'Flush', info: getRank(vals[0]).n + '-high Flush', same: ok ? 'Higher top card or better kickers:' : '', ex: ok ? n + 'S,' + k.map(x => x + 'S').join(',') : '' };
  }
  if (straight) {
    const n = high + 1;
    return { t: 4, rank: '#6', name: 'Straight', info: getRank(high).n + '-high Straight', same: high < 14 ? 'Higher Straight:' : '', ex: high < 14 ? n + 'S,' + (n - 1) + 'H,' + (n - 2) + 'D,' + (n - 3) + 'C,' + (n - 4) + 'S' : '' };
  }
  if (grp[0].cnt === 3) {
    const up = grp[0].v < 14, n = up ? grp[0].v + 1 : 14, k = pickDistinct(new Array(n), 2), ok = up || grp[1].v < 13;
    return { t: 3, rank: '#7', name: 'Three of a Kind', info: 'Three ' + getRank(grp[0].v).p, same: ok ? 'Higher Three of a Kind or better kickers:' : '', ex: ok ? n + 'S,' + n + 'H,' + n + 'D,' + k[0] + 'C,' + k[1] + 'S' : '' };
  }
  if (grp[0].cnt === 2 && grp[1].cnt === 2) {
    const upTop = grp[0].v < 14, upSec = grp[1].v < 13, upKick = grp[2].v < 12;
    const n = upTop ? grp[0].v + 1 : 14;
    const p = upTop ? (grp[1].v === n ? 2 : grp[1].v) : (upSec ? grp[1].v + 1 : 13);
    const k = (!upTop && !upSec && upKick) ? grp[2].v + 1 : pickDistinct(new Array(n, p), 1)[0];
    const ok = upTop || upSec || upKick;
    return { t: 2, rank: '#8', name: 'Two Pair', info: getRank(grp[0].v).p + ' and ' + getRank(grp[1].v).p, same: ok ? 'Higher top pair, second pair, or kicker:' : '', ex: ok ? n + 'S,' + n + 'H,' + p + 'D,' + p + 'C,' + k + 'S' : '' };
  }
  if (grp[0].cnt === 2) {
    const up = grp[0].v < 14, n = up ? grp[0].v + 1 : 14, k = pickDistinct(new Array(n), 3), ok = up || grp[1].v < 13;
    return { t: 1, rank: '#9', name: 'One Pair', info: 'Pair of ' + getRank(grp[0].v).p, same: ok ? (up ? 'Higher Pair (e.g. ' + getRank(n).p + ') or better kickers:' : 'Pair of Aces with better kickers:') : '', ex: ok ? n + 'S,' + n + 'H,' + k[0] + 'D,' + k[1] + 'C,' + k[2] + 'S' : '' };
  }
  const n = vals[0] < 14 ? vals[0] + 1 : 14, k = pickDistinct(new Array(n, n - 1), 4);
  return { t: 0, rank: '#10', name: 'High Card', info: getRank(vals[0]).n + ' High', same: 'Stronger High Card hand:', ex: n + 'S,' + k[0] + 'H,' + k[1] + 'D,' + k[2] + 'C,' + k[3] + 'S' };
}

function render() {
  const slots = document.getElementById('handSlots'), deck = document.getElementById('deck');
  slots.replaceChildren(); deck.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const item = hand[i], div = document.createElement('div');
    if (item) {
      const r = getRank(item.v), s = getSuit(item.c);
      div.className = 'card' + (s.red ? ' red' : '');
      div.innerHTML = '<div class="corner">' + r.l + '<br>' + s.s + '</div><div class="pip">' + s.s + '</div><div class="corner bottom">' + r.l + '<br>' + s.s + '</div>';
      div.onclick = () => { hand = hand.filter(x => x.id !== item.id); render(); };
    } else { div.className = 'empty'; div.textContent = 'Card ' + (i + 1); }
    slots.appendChild(div);
  }
  SUITS.forEach(s => {
    const row = document.createElement('div'); row.className = 'suit-row';
    RANKS.forEach(r => {
      const id = r.v + s.c, used = hand.some(x => x.id === id), cell = document.createElement('div');
      cell.className = 'mini' + (s.red ? ' red' : '') + (used ? ' used' : '');
      cell.innerHTML = r.l + '<br>' + s.s;
      cell.onclick = () => { if (hand.length < 5 && !used) { hand.push({ id, v: r.v, c: s.c }); render(); } };
      row.appendChild(cell);
    });
    deck.appendChild(row);
  });

  const handOut = document.getElementById('handOutput'), beatsOut = document.getElementById('beatsOutput');
  handOut.replaceChildren(); beatsOut.replaceChildren();
  if (hand.length < 5) {
    handOut.innerHTML = '<p style="margin:0;color:#94a3b8;font-size:0.85rem;">Select <strong>' + (5 - hand.length) + '</strong> more card(s).</p>';
    beatsOut.innerHTML = '<p style="margin:0;color:#94a3b8;font-size:0.85rem;">Complete 5 cards to see what beats it.</p>';
    return;
  }
  const res = evaluate(hand);
  handOut.innerHTML = '<div class="result"><div><div class="result-title">' + res.name + '</div><div class="result-sub">' + res.info + '</div></div><div class="rank-pill">' + res.rank + ' / 10</div></div>';
  if (res.t === 9) {
    beatsOut.innerHTML = '<div class="royal-win">Nothing beats a Royal Flush (#1 strongest hand).</div>';
  } else {
    const ul = document.createElement('ul'); ul.className = 'threats';
    if (res.same) ul.appendChild(buildThreatItem('Stronger ' + res.name, res.rank, res.same, res.ex));
    TIERS.filter(x => x.t > res.t).slice().reverse().forEach(x => ul.appendChild(buildThreatItem(x.name, x.rank, x.desc, x.ex)));
    beatsOut.appendChild(ul);
  }
}

function deal() {
  const all = new Array();
  SUITS.forEach(s => RANKS.forEach(r => all.push({ id: r.v + s.c, v: r.v, c: s.c })));
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)), tmp = all[i];
    all[i] = all[j]; all[j] = tmp;
  }
  hand = all.slice(0, 5);
  render();
}

document.getElementById('dealBtn').onclick = deal;
document.getElementById('clearBtn').onclick = () => { hand = new Array(); render(); };
deal();
