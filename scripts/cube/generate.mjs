// 큐브 케이스 그림(SVG)과 cases.json 생성기.
// 사용법: node scripts/cube/generate.mjs <페이지 번들 폴더>
// 공식의 역순을 맞춰진 큐브에 적용해 케이스 상태를 만들고, 단계 조건에 맞는지 검사한 뒤 그린다.
// 케이스에 solve(끝까지 맞추는 전체 순서)가 있으면 상태는 solve로 만들고, 그림 설명과 재생기는 alg만 보여 준다.
// stage가 still인 묶음은 공식 없는 설명 그림이다. SVG만 만들고 cube-data.json에는 넣지 않으며, 본문에서 직접 넣는다.
// stage가 walk인 묶음은 섞인 큐브를 이어서 푸는 예제다. 맞춘 큐브에 base와 start를 적용한 상태에서 카드의 alg를 차례로 실행한다.
// after에 앞 묶음의 이름을 적으면 그 묶음이 끝난 상태에서 turn(큐브 전체 회전)을 한 뒤 이어 간다.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const COLOR = { U: '#FFD500', D: '#FFFFFF', F: '#0051BA', B: '#009E60', R: '#C41E3A', L: '#FF5800' };
const KO = { U: '노랑', D: '흰색', F: '파랑', B: '초록', R: '빨강', L: '주황' };
const GREY = '#A9A9A9';
const LINE = '#1b1b1b';
const NORMAL = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };

// [축, 회전하는 층, 방향]. 방향 -1은 축의 + 쪽에서 볼 때 시계 방향이다.
const ALL = [-1, 0, 1];
const MOVES = {
  R: [0, [1], -1], L: [0, [-1], 1], U: [1, [1], -1], D: [1, [-1], 1], F: [2, [1], -1], B: [2, [-1], 1],
  r: [0, [0, 1], -1], l: [0, [-1, 0], 1], u: [1, [0, 1], -1], d: [1, [-1, 0], 1], f: [2, [0, 1], -1], b: [2, [-1, 0], 1],
  M: [0, [0], 1], E: [1, [0], 1], S: [2, [0], -1],
  x: [0, ALL, -1], y: [1, ALL, -1], z: [2, ALL, -1],
};

const parse = (alg) => alg.replace(/[()\[\]{}]/g, ' ').trim().split(/\s+/).filter(Boolean).map((token) => {
  const m = /^([RLUDFBrludfbMESxyz]|[XYZ])(2?)('?)$/.exec(token);
  if (!m) throw new Error(`알 수 없는 회전 기호: ${token} (${alg})`);
  const face = /[XYZ]/.test(m[1]) ? m[1].toLowerCase() : m[1];
  return { face, turns: m[2] ? 2 : 1, prime: Boolean(m[3]) };
});

const invert = (alg) => parse(alg).reverse()
  .map((m) => m.face + (m.turns === 2 ? '2' : m.prime ? '' : "'"))
  .join(' ');

function rotate(v, axis, dir) {
  const i = (axis + 1) % 3;
  const j = (axis + 2) % 3;
  const r = [...v];
  r[i] = -dir * v[j];
  r[j] = dir * v[i];
  return r;
}

function solved() {
  const stickers = [];
  for (const [face, n] of Object.entries(NORMAL)) {
    const axis = n.findIndex(Boolean);
    for (const a of ALL) for (const b of ALL) {
      const p = [0, 0, 0];
      p[axis] = n[axis];
      p[(axis + 1) % 3] = a;
      p[(axis + 2) % 3] = b;
      stickers.push({ p, n: [...n], home: [...p], face });
    }
  }
  return stickers;
}

function apply(state, alg) {
  for (const m of parse(alg)) {
    const [axis, layers, dir] = MOVES[m.face];
    for (let t = 0; t < m.turns; t++) {
      for (const s of state) {
        if (!layers.includes(s.p[axis])) continue;
        const d = m.prime ? -dir : dir;
        s.p = rotate(s.p, axis, d);
        s.n = rotate(s.n, axis, d);
      }
    }
  }
  return state;
}

const same = (a, b) => a.every((v, i) => v === b[i]);
const isCenter = (s) => s.home.filter(Boolean).length === 1;
const atHome = (s) => same(s.p, s.home) && same(s.n, NORMAL[s.face]);
const inFRSlot = (h) => h[0] === 1 && h[2] === 1 && h[1] < 1;

const ROTATIONS = ['', 'x', 'x2', "x'", 'z', "z'"].flatMap((a) => ['', 'y', 'y2', "y'"].map((b) => `${a} ${b}`.trim()));
const centersHome = (state) => state.filter(isCenter).every(atHome);

// base에서 시작해 공식의 역순을 적용한 케이스 상태와, 그때 센터를 제자리에 두는 사전 회전을 돌려준다.
function orient(base, alg) {
  for (const rot of ROTATIONS) {
    const state = apply(apply(apply(solved(), base), rot), invert(alg));
    const goal = apply(solved(), base);
    const centers = new Map(goal.filter(isCenter).map((s) => [s.face, s.p]));
    if (state.filter(isCenter).every((s) => same(s.p, centers.get(s.face)))) return { state, rot };
  }
  throw new Error(`센터를 맞추는 방향이 없음: ${alg}`);
}

// 초급 첫 층: 흰색이 위, 파랑이 앞, 주황이 오른쪽(맞춘 큐브를 z2로 뒤집은 상태).
// cross는 위 앞 에지, corner는 위 앞 오른쪽 코너가 목표이고, 앞 단계에서 맞춘 조각은 그대로여야 한다.
const TARGET = { cross: [0, 1, 1], corner: [1, 1, 1] };
const kind = (p) => p.filter(Boolean).length;
const firstLayerState = (alg) => apply(apply(solved(), 'z2'), invert(alg));

function layerParts(stage, state) {
  const goal = apply(solved(), 'z2');
  const key = (s) => `${s.home}|${s.face}`;
  const want = new Map(goal.map((s) => [key(s), s]));
  const isTarget = (s) => same(want.get(key(s)).p, TARGET[stage]) && kind(s.home) === kind(TARGET[stage]);
  const isDone = (s) => {
    const g = want.get(key(s));
    if (kind(s.home) === 1) return true;
    if (g.p[1] !== 1 || isTarget(s)) return false;
    return stage === 'corner' || kind(s.home) === 2;
  };
  return { want, key, isTarget, isDone };
}

function verifyLayer(stage, state, alg) {
  const { want, key, isTarget, isDone } = layerParts(stage, state);
  const solvedHere = (s) => same(s.p, want.get(key(s)).p) && same(s.n, want.get(key(s)).n);
  const fail = (why) => { throw new Error(`[${stage}] ${why}: ${alg}`); };
  if (!state.filter(isDone).every(solvedHere)) fail('이미 맞춘 조각이 깨짐');
  if (state.filter(isTarget).every(solvedHere)) fail('이미 맞춰진 상태');
}

// 각 단계에서 이미 맞춰져 있어야 하는 조각이 맞춰져 있는지 검사한다.
function verify(stage, state, alg) {
  const fail = (why) => { throw new Error(`[${stage}] ${why}: ${alg}`); };
  const slot = (s) => `${s.home[0]},${s.home[2]}`;
  const broken = state.filter((s) => s.home[1] !== 1 && !atHome(s));
  if (stage === 'f2l') {
    if (new Set(broken.map(slot)).size > 1 || broken.some((s) => s.home[0] === 0 || s.home[2] === 0)) fail('슬롯 하나 밖의 F2L이 깨짐');
  } else if (stage === 'second') {
    if (broken.some((s) => s.home[1] !== 0 || kind(s.home) !== 2) || new Set(broken.map(slot)).size !== 1) fail('목표 에지 밖의 조각이 깨짐');
  } else if (stage === 'bcross-all') {
    if (state.every(atHome)) fail('이미 맞춰진 상태');
    return;
  } else if (stage === 'bcross') {
    const bottom = state.filter((s) => s.home[1] === -1 && kind(s.home) === 2 && !atHome(s));
    if (new Set(bottom.map((s) => s.home.join())).size !== 1) fail('크로스 에지 하나만 빠져 있어야 함');
    return;
  } else {
    if (!state.every((s) => s.home[1] === 1 || atHome(s))) fail('F2L이 깨짐');
    if (stage === 'pll' && !state.every((s) => s.home[1] !== 1 || s.face !== 'U' || s.n[1] === 1)) fail('윗면 방향이 맞지 않음');
  }
  if (state.every(atHome)) fail('이미 맞춰진 상태');
}

// 설명 그림(still)에서 색을 보여 줄 조각. 나머지는 회색이다.
const SHOW = {
  all: () => true,
  'part-center': (h) => kind(h) === 1,
  'part-edge': (h) => kind(h) === 2,
  'part-corner': (h) => kind(h) === 3,
  'white-cross': (h) => kind(h) === 1 || (kind(h) === 2 && h[1] === -1),
  'white-layer': (h) => kind(h) === 1 || h[1] === -1,
  'two-layers': (h) => kind(h) === 1 || h[1] < 1,
};

function colorOf(stage, s) {
  if (SHOW[stage]) return SHOW[stage](s.home) ? COLOR[s.face] : GREY;
  if (stage === 'f2l' || stage === 'second') return s.home[1] === 1 ? GREY : COLOR[s.face];
  if (stage === 'bcross' || stage === 'bcross-all') return isCenter(s) || (s.home[1] === -1 && kind(s.home) === 2) ? COLOR[s.face] : GREY;
  if (stage === 'pll-corner') return kind(s.home) === 2 && s.home[1] === 1 && s.face !== 'U' ? GREY : COLOR[s.face];
  if (stage === 'move') return COLOR[s.face];
  if (TARGET[stage]) {
    const { isTarget, isDone } = layerParts(stage);
    return isTarget(s) || isDone(s) ? COLOR[s.face] : GREY;
  }
  if (stage === 'oll-edge') return s.face === 'U' && s.home.filter(Boolean).length < 3 ? COLOR.U : GREY;
  if (stage === 'oll') return s.face === 'U' ? COLOR.U : GREY;
  return COLOR[s.face];
}

// 3D 시점: 좌우 32°, 내려다보는 각 28°, 카메라 거리 = 큐브 한 변(3칸)의 7배.
const YAW = 32 * Math.PI / 180;
const PITCH = 28 * Math.PI / 180;
const DIST = 7 * 3;

const view = (v) => {
  const x = v[0] * Math.cos(YAW) - v[2] * Math.sin(YAW);
  const z = v[0] * Math.sin(YAW) + v[2] * Math.cos(YAW);
  return [x, v[1] * Math.cos(PITCH) - z * Math.sin(PITCH), v[1] * Math.sin(PITCH) + z * Math.cos(PITCH)];
};
const project = (v) => {
  const [x, y, z] = view(v);
  const k = DIST / (DIST - z);
  return [x * k * 40, -y * k * 40];
};

function square(center, normal, half) {
  const axis = normal.findIndex(Boolean);
  const i = (axis + 1) % 3;
  const j = (axis + 2) % 3;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => {
    const q = [...center];
    q[i] += u * half;
    q[j] += w * half;
    return project(q);
  });
}

const fmt = (n) => Number(n.toFixed(1));
const polygon = (points, fill) => `<polygon points="${points.map((p) => p.map(fmt).join(',')).join(' ')}" fill="${fill}" stroke="${LINE}" stroke-width="0.8" stroke-linejoin="round"/>`;

function draw3d(stage, state) {
  let body = '';
  for (const s of state) {
    const center = s.p.map((v, i) => v + s.n[i] * 0.5);
    const c = view(center);
    const n = view(s.n);
    if (-c[0] * n[0] - c[1] * n[1] + (DIST - c[2]) * n[2] <= 0) continue;
    body += polygon(square(center, s.n, 0.5), LINE) + polygon(square(center, s.n, 0.43), colorOf(stage, s));
  }
  const corners = [];
  for (const x of [-1.5, 1.5]) for (const y of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) corners.push(project([x, y, z]));
  const xs = corners.map((p) => p[0]);
  const ys = corners.map((p) => p[1]);
  const pad = 3;
  const box = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.map(fmt).join(' ')}">${body}</svg>`;
}

// 윗면 2D: 화면 아래쪽이 앞면이다.
function draw2d(stage, state) {
  const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${LINE}" stroke-width="1.2"/>`;
  let body = '';
  for (const s of state) {
    const [x, y, z] = s.p;
    if (s.n[1] === 1) body += rect(x * 30 - 14, z * 30 - 14, 28, 28, colorOf(stage, s));
    else if (y === 1 && s.n[1] === 0) {
      const w = s.n[0] ? 9 : 28;
      const h = s.n[0] ? 28 : 9;
      body += rect(x * 30 + s.n[0] * 21 - w / 2, z * 30 + s.n[2] * 21 - h / 2, w, h, colorOf(stage, s));
    }
  }
  if (stage === 'pll') body += arrows(state);
  if (stage === 'pll-corner') body += arrows(state.filter((s) => kind(s.home) !== 2));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 120 120">${body}</svg>`;
}

// PLL 화살표: 각 조각이 지금 위치에서 가야 할 위치로. 두 조각의 맞교환은 양방향 화살표 하나로 그린다.
function arrows(state) {
  const moves = state
    .filter((s) => s.face === 'U' && !isCenter(s) && !same(s.p, s.home))
    .map((s) => ({ from: [s.p[0], s.p[2]], to: [s.home[0], s.home[2]] }));
  const done = new Set();
  let out = '';
  for (const m of moves) {
    const key = `${m.from}>${m.to}`;
    if (done.has(key)) continue;
    const swap = moves.some((o) => same(o.from, m.to) && same(o.to, m.from));
    if (swap) done.add(`${m.to}>${m.from}`);
    const dx = m.to[0] - m.from[0];
    const dz = m.to[1] - m.from[1];
    const len = Math.hypot(dx, dz);
    const u = [dx / len, dz / len];
    const a = [m.from[0] * 30 + u[0] * 6, m.from[1] * 30 + u[1] * 6];
    const b = [m.to[0] * 30 - u[0] * 6, m.to[1] * 30 - u[1] * 6];
    const head = (p, d) => `<polygon points="${[p, [p[0] - d[0] * 8 - d[1] * 4.5, p[1] - d[1] * 8 + d[0] * 4.5], [p[0] - d[0] * 8 + d[1] * 4.5, p[1] - d[1] * 8 - d[0] * 4.5]].map((q) => q.map(fmt).join(',')).join(' ')}" fill="${LINE}"/>`;
    out += `<line x1="${fmt(a[0])}" y1="${fmt(a[1])}" x2="${fmt(b[0])}" y2="${fmt(b[1])}" stroke="${LINE}" stroke-width="2.4"/>${head(b, u)}`;
    if (swap) out += head(a, [-u[0], -u[1]]);
  }
  return out;
}

// 그림의 대체 텍스트. 색을 구분하기 어려운 독자를 위해 색 이름을 적는다.
function describe(stage, state) {
  const where = (p) => [p[1] === 1 ? '위' : p[1] === -1 ? '아래' : '', p[2] === 1 ? '앞' : p[2] === -1 ? '뒤' : '', p[0] === 1 ? '오른쪽' : p[0] === -1 ? '왼쪽' : ''].filter(Boolean).join(' ');
  if (stage === 'move') return '맞춘 큐브에 이 회전을 적용한 모습';
  if (stage === 'bcross-all') return '흰 에지 네 개가 흩어진 상태';
  if (!['f2l', 'second', 'bcross'].includes(stage) && !TARGET[stage]) return '윗면에서 내려다본 마지막 층';
  const faceName = (n) => Object.entries(NORMAL).find(([, v]) => same(v, n))[0];
  const side = { U: '위', D: '아래', F: '앞', B: '뒤', R: '오른', L: '왼' };
  const piece = (home) => {
    const list = state.filter((s) => same(s.home, home));
    return `${where(list[0].p)}(${list.map((s) => `${side[faceName(s.n)]}쪽 ${KO[s.face]}`).join(', ')})`;
  };
  if (TARGET[stage]) {
    const { isTarget } = layerParts(stage);
    return `맞출 조각은 ${piece(state.find(isTarget).home)}`;
  }
  if (stage !== 'f2l') return `넣을 에지는 ${piece(state.find((s) => kind(s.home) === 2 && s.home[1] === (stage === 'bcross' ? -1 : 0) && !atHome(s)).home)}`;
  const broken = state.find((s) => s.home[1] === 0 && kind(s.home) === 2 && !atHome(s)) || state.find((s) => s.home[1] === -1 && kind(s.home) === 3 && !atHome(s));
  const [x, , z] = broken ? broken.home : [1, 0, 1];
  return `코너는 ${piece([x, -1, z])}, 에지는 ${piece([x, 0, z])}`;
}

// 3D 재생기의 회색 칸. 카드 그림과 같은 기준(colorOf)으로 조각마다 계산한다.
// 재생기의 큐브는 흰색이 위, 초록이 앞이라 색 이름을 x2로 옮겨 조각을 찾는다.
const PLAYER_FACE = { U: 'D', D: 'U', F: 'B', B: 'F', R: 'R', L: 'L' };
// cubing.js의 조각 번호 순서.
const ORBITS = {
  EDGES: ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL'],
  CORNERS: ['UFR', 'UBR', 'UBL', 'UFL', 'DFR', 'DFL', 'DBL', 'DBR'],
  CENTERS: ['U', 'L', 'F', 'R', 'B', 'D'],
};
const pieceKey = (faces) => [...faces].sort().join('');

// '-' 모두 보임, 'O' 윗면(또는 아랫면) 색만 보임, 'I' 회색.
function playerMask(stage, state) {
  if (stage === 'move') return '';
  const pieces = new Map();
  for (const s of state) {
    const id = s.home.join();
    if (!pieces.has(id)) pieces.set(id, []);
    pieces.get(id).push(s);
  }
  const chars = new Map();
  for (const stickers of pieces.values()) {
    const faces = stickers.map((s) => PLAYER_FACE[s.face]);
    // 마지막 층 순열 그림은 윗면에서 내려다본 것이라, 아래 두 층의 조각은 설명과 관계가 없다.
    const below = ['pll', 'pll-corner'].includes(stage) && !isCenter(stickers[0]) && stickers[0].home[1] !== 1;
    const shown = below ? [] : stickers.filter((s) => colorOf(stage, s) !== GREY).map((s) => PLAYER_FACE[s.face]);
    const primary = faces.find((f) => 'UD'.includes(f)) || faces.find((f) => 'FB'.includes(f)) || faces[0];
    let char;
    if (shown.length === faces.length) char = '-';
    else if (shown.length === 0) char = 'I';
    else if (shown.length === 1 && shown[0] === primary) char = 'O';
    else throw new Error(`재생기로 나타낼 수 없는 회색 배치: ${stage} ${faces.join('')}`);
    chars.set(pieceKey(faces), char);
  }
  const orbits = Object.entries(ORBITS).map(([name, list]) => [name, list.map((key) => chars.get(pieceKey(key))).join('')]);
  if (orbits.every(([, c]) => /^-+$/.test(c))) return '';
  return orbits.map(([name, c]) => `${name}:${c}`).join(',');
}

// 예제 풀이(walk)의 단계가 끝났을 때 맞춰져 있어야 하는 조각. 센터의 위치를 기준으로 하므로 큐브를 돌려 잡아도 된다.
const DONE = {
  cross: (h) => kind(h) === 2 && h[1] === -1,
  'first-layer': (h) => h[1] === -1,
  'two-layers': (h) => h[1] < 1,
  'yellow-cross': (h) => h[1] < 1,
  'yellow-face': (h) => h[1] < 1,
  corners: (h) => h[1] < 1 || kind(h) === 3,
  solved: () => true,
};

function verifyWalk(state, check, placed, name) {
  const goal = ROTATIONS.map((rot) => apply(solved(), rot)).find((g) => g.every((s, i) => !isCenter(s) || same(s.p, state[i].p)));
  const fits = (test) => state.every((s, i) => !test(s.home) || (same(s.p, goal[i].p) && same(s.n, goal[i].n)));
  const fail = (why) => { throw new Error(`[walk] ${name}: ${why}`); };
  if (check && !DONE[check]) fail(`알 수 없는 check: ${check}`);
  if (check && !fits(DONE[check])) fail(`${check} 상태가 아님`);
  if (check === 'yellow-cross' || check === 'yellow-face') {
    const up = state.every((s) => s.face !== 'U' || (check === 'yellow-cross' && kind(s.home) === 3) || s.n[1] === 1);
    if (!up) fail('노란 칸이 위를 보지 않음');
  }
  for (const faces of placed) {
    const home = [...faces].reduce((h, f) => h.map((v, i) => v + NORMAL[f][i]), [0, 0, 0]);
    if (!fits((h) => same(h, home))) fail(`${faces} 조각이 제자리에 없음`);
  }
}

function describeWalk(c, state) {
  if (!c.place) return SHOW[c.show] ? '이 단계를 시작할 때의 큐브' : '윗면에서 내려다본 마지막 층';
  const side = { U: '위', D: '아래', F: '앞', B: '뒤', R: '오른', L: '왼' };
  const list = c.place.map((faces) => {
    const home = [...faces].reduce((h, f) => h.map((v, i) => v + NORMAL[f][i]), [0, 0, 0]);
    return [...faces].map((f) => {
      const s = state.find((q) => q.face === f && same(q.home, home));
      return `${side[Object.keys(NORMAL).find((k) => same(NORMAL[k], s.n))]}쪽 ${KO[f]}`;
    }).join(', ');
  });
  return `맞출 조각은 ${list.map((v) => `(${v})`).join('와 ')}`;
}

const AUF = ['', 'U', 'U2', "U'"];
function signature(kindName, alg) {
  const forms = [];
  for (const a of AUF) for (const b of AUF) {
    let state;
    if (kindName === 'pll') state = apply(apply(apply(solved(), a), invert(orientRot(alg) + ' ' + alg).trim()), b);
    else state = apply(apply(apply(solved(), orientRot(alg)), invert(alg)), a);
    let cells;
    if (kindName === 'oll') cells = state.filter((s) => s.face === 'U').map((s) => `${s.p}/${s.n}`);
    else if (kindName === 'pll') cells = state.filter((s) => s.home[1] === 1).map((s) => `${s.face}${s.home}>${s.p}/${s.n}`);
    else {
      const slot = state.find((s) => s.home[1] === -1 && kind(s.home) === 3 && !(same(s.p, s.home) && same(s.n, NORMAL[s.face])));
      const pair = slot || state.find((s) => s.home[1] === 0 && kind(s.home) === 2 && !atHome(s));
      const turn = { '1,1': '', '-1,1': "y'", '-1,-1': 'y2', '1,-1': 'y' }[`${pair.home[0]},${pair.home[2]}`];
      const rotated = apply(state.map((s) => ({ ...s, p: [...s.p], n: [...s.n] })), turn);
      const colorKind = (s) => {
        if (s.face === 'D') return 'd';
        const [home] = apply([{ p: [...NORMAL[s.face]], n: [...NORMAL[s.face]] }], turn);
        return home.n[0] ? 'x' : 'z';
      };
      cells = rotated.filter((s) => s.home[0] === pair.home[0] && s.home[2] === pair.home[2] && s.home[1] < 1).map((s) => `${s.home[1]}:${kind(s.home)}:${colorKind(s)}@${s.p}/${s.n}`);
    }
    forms.push(cells.sort().join(';'));
    if (kindName !== 'pll') break;
  }
  if (kindName !== 'pll') {
    for (const a of AUF.slice(1)) {
      const state = apply(apply(apply(solved(), orientRot(alg)), invert(alg)), a);
      if (kindName === 'oll') forms.push(state.filter((s) => s.face === 'U').map((s) => `${s.p}/${s.n}`).sort().join(';'));
    }
  }
  return forms.sort()[0];
}
const orientRot = (alg) => orient('', alg).rot;

const outRoot = process.argv[2];
if (!outRoot) throw new Error('사용법: node scripts/cube/generate.mjs <페이지 번들 폴더>');
const sets = JSON.parse(readFileSync(join(outRoot, 'cube-cases.json'), 'utf8'));
mkdirSync(join(outRoot, 'cube'), { recursive: true });
const result = {};
const walks = {};
for (const [name, set] of Object.entries(sets)) {
  if (set.stage === 'still') {
    set.cases.forEach((c, i) => {
      if (!SHOW[c.show]) throw new Error(`알 수 없는 show: ${c.show}`);
      writeFileSync(join(outRoot, `cube/${name}-${String(i + 1).padStart(2, '0')}.svg`), draw3d(c.show, apply(solved(), c.setup || '')));
    });
    continue;
  }
  if (set.stage === 'walk') {
    const from = set.after ? walks[set.after] : { moves: [set.base, set.start].filter(Boolean).join(' '), placed: [] };
    let moves = [from.moves, set.turn].filter(Boolean).join(' ');
    const placed = [...from.placed];
    result[name] = set.cases.map((c, i) => {
      const state = apply(solved(), moves);
      const file = `cube/${name}-${String(i + 1).padStart(2, '0')}.svg`;
      const flat = !SHOW[c.show];
      writeFileSync(join(outRoot, file), flat ? draw2d(c.show, state) : draw3d(c.show, state));
      const setup = `x2 ${moves}`;
      moves = `${moves} ${c.alg}`;
      placed.push(...(c.finishes || c.place || []));
      verifyWalk(apply(solved(), moves), c.check, placed, c.name);
      return { name: c.name, alg: c.alg, img: file, alt: `${c.name}: ${describeWalk(c, state)}`, setup, mask: playerMask(c.show, state) };
    });
    walks[name] = { moves, placed };
    continue;
  }
  if (set.unique) {
    // 케이스 표: 윗면 돌리기를 무시해도 서로 다른 케이스여야 한다(중복·오타 검출).
    const seen = new Map();
    for (const c of set.cases) {
      const sig = signature(set.unique, c.solve || c.alg);
      if (seen.has(sig)) throw new Error(`같은 케이스: ${seen.get(sig)} / ${c.name}`);
      seen.set(sig, c.name);
    }
  }
  result[name] = set.cases.map((c, i) => {
    // move는 회전 기호 설명용: 케이스가 아니라 맞춘 큐브에 그대로 적용한다.
    const isMove = set.stage === 'move';
    const isLayer = Boolean(TARGET[set.stage]);
    const solve = c.solve || c.alg;
    const oriented = isMove || isLayer ? null : orient('', solve);
    const state = isMove ? apply(solved(), c.alg) : isLayer ? firstLayerState(solve) : oriented.state;
    if (isLayer) verifyLayer(set.stage, state, solve);
    else if (!isMove) verify({ 'oll-edge': 'oll', 'pll-corner': 'pll' }[set.stage] || set.stage, state, c.alg);
    const file = `cube/${name}-${String(i + 1).padStart(2, '0')}.svg`;
    writeFileSync(join(outRoot, file), ['f2l', 'second', 'bcross', 'bcross-all'].includes(set.stage) || isMove || isLayer ? draw3d(set.stage, state) : draw2d(set.stage, state));
    // 재생기는 흰색이 위인 큐브에서 시작하므로 x2로 노랑 위·파랑 앞을 만든다.
    // 재생기는 [ ] { } 묶음과 대문자 회전을 읽지 못하므로 회전 기호만 남긴다.
    const clean = parse(c.alg).map((m) => m.face + (m.turns === 2 ? '2' : '') + (m.prime ? "'" : '')).join(' ');
    return { name: c.name, alg: clean, img: file, alt: `${c.name}: ${describe(set.stage, state)}`, setup: isMove ? 'x2' : isLayer ? `y2 ${invert(solve)}` : ['x2', oriented.rot, invert(solve)].filter(Boolean).join(' '), mask: playerMask(set.stage, state) };
  });
}
writeFileSync(join(outRoot, 'cube-data.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(Object.entries(result).map(([k, v]) => `${k}: ${v.length}개 검증·생성`).join('\n'));
