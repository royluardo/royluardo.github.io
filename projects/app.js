const SUITS = [
  { c: 'S', s: '\u2660', red: false },
  { c: 'H', s: '\u2665', red: true },
  { c: 'D', s: '\u2666', red: true },
  { c: 'C', s: '\u2663', red: false }
];

const RANKS = [
  { v: 14, l: 'A', n: 'Ace', p: 'Aces' },
  { v: 13, l: 'K', n: 'King', p: 'Kings' },
  { v: 12, l: 'Q', n: 'Queen', p: 'Queens' },
  { v: 11, l: 'J', n: 'Jack', p: 'Jacks' },
  { v: 10, l: '10', n: 'Ten', p: 'Tens' },
  { v: 9, l: '9', n: 'Nine', p: 'Nines' },
  { v: 8, l: '8', n: 'Eight', p: 'Eights' },
  { v: 7, l: '7', n: 'Seven', p: 'Sevens' },
  { v: 6, l: '6', n: 'Six', p: 'Sixes' },
  { v: 5, l: '5', n: 'Five', p: 'Fives' },
  { v: 4, l: '4', n: 'Four', p: 'Fours' },
  { v: 3, l: '3', n: 'Three', p: 'Threes' },
  { v: 2, l: '2', n: 'Two', p: 'Twos' }
];

const TIERS = [
  { t: 9, name: 'Royal Flush', desc: 'A-K-Q-J-10 of the same suit.', ex: '14S,13S,12S,11S,10S' },
  { t: 8, name: 'Straight Flush', desc: 'Five consecutive cards of the same suit.', ex: '9H,8H,7H,6H,5H' },
  { t: 7, name: 'Four of a Kind', desc: 'Four cards of the same rank.', ex: '11S,11H,11D,11C,14S' },
  { t: 6, name: 'Full House', desc: 'Three of a kind plus a pair.', ex: '13S,13H,13D,9C,9S' },
  { t: 5, name: 'Flush', desc: 'Any five cards of the same suit.', ex: '14D,11D,8D,6D,3D' },
  { t: 4, name: 'Straight', desc: 'Five consecutive cards of mixed suits.', ex: '10S,9H,8D,7C,6S' },
  { t: 3, name: 'Three of a Kind', desc: 'Three cards of the same rank.', ex: '7S,7H,7D,14C,10S' },
  { t: 2, name: 'Two Pair', desc: 'Two different pairs.', ex: '12S,12H,5D,5C,14S' },
  { t: 1, name: 'One Pair', desc: 'Two cards of the same rank.', ex: '10S,10H,14D,9C,4S' }
];

let hand = new Array();

function getRank(v) { return RANKS.find(r => r.v === v); }
function getSuit(c) { return SUITS.find(s => s.c === c); }

function renderMiniRow(codeStr) {
  if (!codeStr) return '';
  let row = '<div class="example-cards">';
  codeStr.split(',').forEach(code => {
    const suitCode = code.slice(-1);
    const val = Number(code.slice(0, -1));
    const r = getRank(val), s = getSuit(suitCode);
    row += '<div class="ex-card' + (s.red ? ' red' : '') + '">' + r.l + s.s + '</div>';
  });
  row += '</div>';
  return row;
}

function evaluate(cards) {
  const sorted = cards.slice().sort((a, b) => b.v - a.v);
  const vals = sorted.map(x => x.v);
  const flush = sorted.every(x => x.c === sorted[0].c);
  const uniq = Array.from(new Set(vals));

  let straight = false;
  let high = 0;
  if (uniq.length === 5) {
    if (vals[0] - vals[4] === 4) { straight = true; high = vals[0]; }
    else if (vals.join(',') === '14,5,4,3,2') { straight = true; high = 5; }
  }

  const map = {};
  vals.forEach(v => { map[v] = (map[v] || 0) + 1; });
  const grp = Object.keys(map)
    .map(k => ({ v: Number(k), cnt: map[k] }))
    .sort((a, b) => (b.cnt - a.cnt) || (b.v - a.v));

  if (flush && straight && high === 14) return { t: 9, name: 'Royal Flush', info: 'Ace-high Straight Flush', same: '', ex: '' };

  if (flush && straight) {
    const n = high + 1;
    return {
      t: 8, name: 'Straight Flush', info: getRank(high).n + '-high',
      same: high < 13 ? 'Any Straight Flush higher than ' + getRank(high).n + '-high:' : '',
      ex: high < 13 ? n + 'S,' + (n - 1) + 'S,' + (n - 2) + 'S,' + (n - 3) + 'S,' + (n - 4) + 'S' : ''
    };
  }

  if (grp[0].cnt === 4) {
    const n = grp[0].v + 1;
    return {
      t: 7, name: 'Four of a Kind', info: 'Four ' + getRank(grp[0].v).p,
      same: grp[0].v < 14 ? 'Four of a Kind higher than ' + getRank(grp[0].v).p + ':' : '',
      ex: grp[0].v < 14 ? n + 'S,' + n + 'H,' + n + 'D,' + n + 'C,2S' : ''
    };
  }

  if (grp[0].cnt === 3 && grp[1].cnt === 2) {
    const n = grp[0].v < 14 ? grp[0].v + 1 : 14;
    const p = grp[0].v < 14 ? 2 : (grp[1].v < 13 ? grp[1].v + 1 : 13);
    return {
      t: 6, name: 'Full House', info: getRank(grp[0].v).p + ' full of ' + getRank(grp[1].v).p,
      same: 'Higher trips or higher pair:',
      ex: n + 'S,' + n + 'H,' + n + 'D,' + p + 'C,' + p + 'S'
    };
  }

  if (flush) {
    const n = vals[0] < 14 ? vals[0] + 1 : 14;
    return {
      t: 5, name: 'Flush', info: getRank(vals[0]).n + '-high Flush',
      same: 'Higher top card or better kickers:',
      ex: n + 'S,12S,10S,8S,4S'
    };
  }

  if (straight) {
    const n = high + 1;
    return {
      t: 4, name: 'Straight', info: getRank(high).n + '-high Straight',
      same: high < 14 ? 'Any Straight higher than ' + getRank(high).n + '-high:' : '',
      ex: high < 14 ? n + 'S,' + (n - 1) + 'H,' + (n - 2) + 'D,' + (n - 3) + 'C,' + (n - 4) + 'S' : ''
    };
  }

  if (grp[0].cnt === 3) {
    const n = grp[0].v < 14 ? grp[0].v + 1 : 14;
    return {
      t: 3, name: 'Three of a Kind', info: 'Three ' + getRank(grp[0].v).p,
      same: 'Higher Three of a Kind or better kickers:',
      ex: n + 'S,' + n + 'H,' + n + 'D,13C,9S'
    };
  }

  if (grp[0].cnt === 2 && grp[1].cnt === 2) {
    const n = grp[0].v < 14 ? grp[0].v + 1 : 14;
    const p = grp[0].v < 14 ? 3 : (grp[1].v < 13 ? grp[1].v + 1 : 13);
    return {
      t: 2, name: 'Two Pair', info: getRank(grp[0].v).p + ' and ' + getRank(grp[1].v).p,
      same: 'Higher top pair, higher second pair, or better kicker:',
      ex: n + 'S,' + n + 'H,' + p + 'D,' + p + 'C,13S'
    };
  }

  if (grp[0].cnt === 2) {
    const n = grp[0].v < 14 ? grp[0].v + 1 : 14;
    return {
      t: 1, name: 'One Pair', info: 'Pair of ' + getRank(grp[0].v).p,
      same: grp[0].v < 14 ? 'Any Pair higher than ' + getRank(grp[0].v).p + ', or better kickers:' : 'Pair of Aces with better kickers:',
      ex: n + 'S,' + n + 'H,13D,11C,7S'
    };
  }

  const n = vals[0] < 14 ? vals[0] + 1 : 14;
  return {
    t: 0, name: 'High Card', info: getRank(vals[0]).n + ' High',
    same: 'Any High Card hand stronger than ' + vals.map(v => getRank(v).l).join('-') + ':',
    ex: n + 'S,13H,11D,8C,4S'
  };
}

function render() {
  const slots = document.getElementById('handSlots');
  slots.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const item = hand[i];
    const div = document.createElement('div');
    if (item) {
      const r = getRank(item.v), s = getSuit(item.c);
      div.className = 'card' + (s.red ? ' red' : '');
      div.innerHTML =
        '<div class="corner">' + r.l + '<br>' + s.s + '</div>' +
        '<div class="pip">' + s.s + '</div>' +
        '<div class="corner bottom">' + r.l + '<br>' + s.s + '</div>';
      div.onclick = () => { hand = hand.filter(x => x.id !== item.id); render(); };
    } else {
      div.className = 'empty';
      div.textContent = 'Card ' + (i + 1);
    }
    slots.appendChild(div);
  }

  const deck = document.getElementById('deck');
  deck.innerHTML = '';
  SUITS.forEach(s => {
    const row = document.createElement('div');
    row.className = 'suit-row';
    RANKS.forEach(r => {
      const id = r.v + s.c;
      const used = hand.some(x => x.id === id);
      const cell = document.createElement('div');
      cell.className = 'mini' + (s.red ? ' red' : '') + (used ? ' used' : '');
      cell.innerHTML = r.l + '<br>' + s.s;
      cell.onclick = () => { if (hand.length < 5 && !used) { hand.push({ id, v: r.v, c: s.c }); render(); } };
      row.appendChild(cell);
    });
    deck.appendChild(row);
  });

  const handOut = document.getElementById('handOutput');
  const beatsOut = document.getElementById('beatsOutput');

  if (hand.length < 5) {
    handOut.innerHTML = '<p style="margin:0;color:#94a3b8;font-size:0.85rem;">Select <strong>' + (5 - hand.length) + '</strong> more card(s) from the deck.</p>';
    beatsOut.innerHTML = '<p style="margin:0;color:#94a3b8;font-size:0.85rem;">Complete a 5-card hand to see what beats it.</p>';
    return;
  }

  const res = evaluate(hand);
  handOut.innerHTML = '<div class="result"><div class="result-title">' + res.name + '</div><div class="result-sub">' + res.info + '</div></div>';

  if (res.t === 9) {
    beatsOut.innerHTML = '<div class="royal-win">Nothing beats a Royal Flush. It is the highest possible hand in poker.</div>';
  } else {
    let html = '<ul class="threats">';
    if (res.same) {
      html += '<li><strong>Stronger ' + res.name + '</strong>' + res.same + renderMiniRow(res.ex) + '</li>';
    }
    TIERS.filter(x => x.t > res.t).slice().reverse().forEach(x => {
      html += '<li><strong>' + x.name + '</strong>' + x.desc + renderMiniRow(x.ex) + '</li>';
    });
    html += '</ul>';
    beatsOut.innerHTML = html;
  }
}

function deal() {
  const all = new Array();
  SUITS.forEach(s => RANKS.forEach(r => all.push({ id: r.v + s.c, v: r.v, c: s.c })));
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  hand = all.slice(0, 5);
  render();
}

document.getElementById('dealBtn').onclick = deal;
document.getElementById('clearBtn').onclick = () => { hand = new Array(); render(); };
deal();
