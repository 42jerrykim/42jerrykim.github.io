// 큐브 케이스 그림(SVG)과 cases.json 생성기.
// 사용법: node scripts/cube/generate.mjs <페이지 번들 폴더>
// 공식의 역순을 맞춰진 큐브에 적용해 케이스 상태를 만들고, 단계 조건에 맞는지 검사한 뒤 그린다.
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

const parse = (alg) => alg.replace(/[()]/g, ' ').trim().split(/\s+/).filter(Boolean).map((token) => {
  const m = /^([RLUDFBrludfbMESxyz])(2?)('?)$/.exec(token);
  if (!m) throw new Error(`알 수 없는 회전 기호: ${token} (${alg})`);
  return { face: m[1], turns: m[2] ? 2 : 1, prime: Boolean(m[3]) };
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

function caseState(alg) {
  const state = apply(solved(), invert(alg));
  if (!state.filter(isCenter).every(atHome)) throw new Error(`공식에 순 회전이 남습니다. 지원하지 않음: ${alg}`);
  return state;
}

// 각 단계에서 이미 맞춰져 있어야 하는 조각이 맞춰져 있는지 검사한다.
function verify(stage, state, alg) {
  const fail = (why) => { throw new Error(`[${stage}] ${why}: ${alg}`); };
  if (stage === 'f2l') {
    if (!state.every((s) => s.home[1] === 1 || inFRSlot(s.home) || atHome(s))) fail('앞 오른쪽 슬롯 밖의 F2L이 깨짐');
  } else {
    if (!state.every((s) => s.home[1] === 1 || atHome(s))) fail('F2L이 깨짐');
    if (stage === 'pll' && !state.every((s) => s.home[1] !== 1 || s.face !== 'U' || s.n[1] === 1)) fail('윗면 방향이 맞지 않음');
  }
  if (state.every(atHome)) fail('이미 맞춰진 상태');
}

function colorOf(stage, s) {
  if (stage === 'f2l') return s.home[1] === 1 ? GREY : COLOR[s.face];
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
  if (stage !== 'f2l') return '윗면에서 내려다본 마지막 층';
  const faceName = (n) => Object.entries(NORMAL).find(([, v]) => same(v, n))[0];
  const side = { U: '윗', D: '아랫', F: '앞', B: '뒤', R: '오른', L: '왼' };
  const piece = (home) => {
    const list = state.filter((s) => same(s.home, home));
    return `${where(list[0].p)}(${list.map((s) => `${side[faceName(s.n)]}쪽 ${KO[s.face]}`).join(', ')})`;
  };
  return `모서리 조각은 ${piece([1, -1, 1])}, 에지 조각은 ${piece([1, 0, 1])}`;
}

// 재생기의 조각 번호는 흰색이 위인 기준이라, 화면의 윗층(노랑)은 재생기의 D층 조각이다.
const F2L_MASK = 'EDGES:----IIII----,CORNERS:----IIII,CENTERS:-----I';

const outRoot = process.argv[2];
if (!outRoot) throw new Error('사용법: node scripts/cube/generate.mjs <페이지 번들 폴더>');
const sets = JSON.parse(readFileSync(join(outRoot, 'cube-cases.json'), 'utf8'));
mkdirSync(join(outRoot, 'cube'), { recursive: true });
const result = {};
for (const [name, set] of Object.entries(sets)) {
  result[name] = set.cases.map((c, i) => {
    const state = caseState(c.alg);
    verify(set.stage === 'oll-edge' ? 'oll' : set.stage, state, c.alg);
    const file = `cube/${name}-${String(i + 1).padStart(2, '0')}.svg`;
    writeFileSync(join(outRoot, file), set.stage === 'f2l' ? draw3d(set.stage, state) : draw2d(set.stage, state));
    // 재생기는 흰색이 위인 큐브에서 시작하므로 x2로 노랑 위·파랑 앞을 만든다.
    return { name: c.name, alg: c.alg, img: file, alt: `${c.name}: ${describe(set.stage, state)}`, setup: `x2 ${invert(c.alg)}`, mask: set.stage === 'f2l' ? F2L_MASK : '' };
  });
}
writeFileSync(join(outRoot, 'cube-data.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(Object.entries(result).map(([k, v]) => `${k}: ${v.length}개 검증·생성`).join('\n'));
