/* =========================================================
   2026 → 2027 全球跨年煙火時區實況牆
   純原生 JavaScript，零建置、零外部資源
   模組：時間計算 / 城市資料 / 夜景照片與水面倒影 / 世界地圖 / 煙火 / 音效 / 純淨模式 / 煙火秀 / 許願牆 / 直播
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SMALL = window.matchMedia && matchMedia('(max-width: 640px)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------------------------------------------------------
     1. 時間
     支援 ?now=2026-12-31T12:59:50Z 模擬時間，方便預覽各城市跨年瞬間
     --------------------------------------------------------- */
  const HOUR = 3600000;
  const TARGET_UTC = Date.UTC(2027, 0, 1, 0, 0, 0);
  let simShift = 0;
  try {
    const sim = new URLSearchParams(location.search).get('now');
    if (sim) {
      const t = Date.parse(sim);
      if (!Number.isNaN(t)) simShift = t - Date.now();
    }
  } catch (e) { /* 忽略 */ }
  const now = () => Date.now() + simShift;

  const pad = (n, len = 2) => String(n).padStart(len, '0');
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  const targetOf = (c) => TARGET_UTC - c.offset * HOUR;
  const fmtOffset = (o) => 'UTC' + (o >= 0 ? '+' : '−') + Math.abs(o);

  function localParts(c, t) {
    const d = new Date(t + c.offset * HOUR);
    return {
      y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(),
      h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds(),
      wd: WEEK[d.getUTCDay()]
    };
  }
  /** 倒數用：無條件進位到秒，00:00:00 那一刻才歸零 */
  function splitCeil(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    return { total, h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
  }
  /** 已跨年經過時間：無條件捨去 */
  function splitFloor(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    return { total, h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
  }
  const hms = (p) => `${pad(p.h)}:${pad(p.m)}:${pad(p.s)}`;

  /* ---------------------------------------------------------
     2. 城市資料（依跨年順序）
     --------------------------------------------------------- */
  const CITIES = [
    {
      id: 'taipei', group: 'tw', region: '台北', shortName: '台北 101', name: '台北 101', en: 'Taipei',
      offset: 8, lon: 122.4, lat: 24.9,
      landmark: '台北 101 摩天大樓',
      desc: '101 大樓化身巨型煙火台，整棟樓從腳到頂噴發光芒，信義區一起倒數。',
      theme: { sky1: '#04122a', sky2: '#0e3a57', sky3: '#1d6f7a', accent: '#7fe3c4', accent2: '#ffd36b' },
      fw: ['#7fe3c4', '#ffd36b', '#ffffff', '#6ab8ff', '#ff8fb1']
    },
    {
      id: 'kaohsiung', group: 'tw', region: '高雄', shortName: '義大世界', name: '高雄義大世界', en: 'Kaohsiung',
      offset: 8, lon: 119.8, lat: 21.8,
      landmark: '義大摩天輪 × 皇家城堡',
      desc: '南台灣最具代表性的立體高空煙火，在璀璨摩天輪與歐式城堡夜色中浪漫迎接 2027。',
      theme: { sky1: '#140824', sky2: '#35154a', sky3: '#73305f', accent: '#ffcf70', accent2: '#ff82a9' },
      fw: ['#ffcf70', '#ff82a9', '#ffffff', '#ff9f5a', '#b69cff']
    },
    {
      id: 'tamsui', group: 'tw', region: '新北', shortName: '淡水八里', name: '淡水八里跨河煙火', en: 'Tamsui · Bali',
      offset: 8, lon: 120.7, lat: 26.2,
      landmark: '淡江大橋 × 淡水河夜景',
      // 淡水的煙火不是午夜放：台灣時間 12/31 20:27 開始，長 13 分 14 秒
      fireworks: { start: Date.UTC(2026, 11, 31, 12, 27, 0), end: Date.UTC(2026, 11, 31, 12, 40, 14), label: '12/31 晚上 20:27' },
      desc: '橫跨淡水與八里的雙岸跨河煙火，璀璨光瀑映照在寬闊河面與斜張橋影之間。',
      theme: { sky1: '#061026', sky2: '#132d52', sky3: '#2a5878', accent: '#ffd27d', accent2: '#7ce2ff' },
      fw: ['#ffd27d', '#7ce2ff', '#ffffff', '#ff9b7d', '#9ef0c8']
    },
    {
      id: 'newyork', group: 'global', region: '美國', shortName: '紐約', name: '紐約時代廣場', en: 'New York',
      offset: -5, lon: -73.99, lat: 40.76,
      landmark: '時代廣場水晶球',
      desc: '人潮擠滿時代廣場，一起看水晶球在最後一分鐘緩緩落下。',
      theme: { sky1: '#0e0420', sky2: '#320d4c', sky3: '#6a1d7a', accent: '#ff6ad5', accent2: '#6af2ff' },
      fw: ['#ff6ad5', '#6af2ff', '#ffffff', '#fff36a', '#8c7bff']
    },
    {
      id: 'kawaguchiko', group: 'global', region: '日本', shortName: '河口湖', name: '山梨河口湖', en: 'Kawaguchiko',
      offset: 9, lon: 138.76, lat: 35.51,
      landmark: '富士山 × 河口湖冬花火',
      desc: '冬夜清澄的河口湖畔，富士山雪頂映照平靜湖面，跨年煙火在山影與湖水之間燦爛綻放。',
      theme: { sky1: '#090e24', sky2: '#1b2b52', sky3: '#4c4e82', accent: '#ffd384', accent2: '#9cd6ff' },
      fw: ['#ffd384', '#ffffff', '#ff9ec4', '#9cd6ff', '#ffb067']
    },
    {
      id: 'dubai', group: 'global', region: '阿聯', shortName: '杜拜', name: '杜拜', en: 'Dubai',
      offset: 4, lon: 55.27, lat: 25.20,
      landmark: '哈里發塔',
      desc: '世界最高的哈里發塔用燈光秀和煙火點亮沙漠夜空。',
      theme: { sky1: '#140a05', sky2: '#43230f', sky3: '#8a4d1c', accent: '#ffd166', accent2: '#ffefc2' },
      fw: ['#ffd166', '#ffefc2', '#ff9f43', '#ffffff', '#f6c1ff']
    },
    {
      id: 'london', group: 'global', region: '英國', shortName: '倫敦', name: '倫敦', en: 'London',
      offset: 0, lon: -0.12, lat: 51.50,
      landmark: '大笨鐘 × 倫敦眼',
      desc: '大笨鐘敲響午夜十二下，泰晤士河畔的倫敦眼四周迸出煙火。',
      theme: { sky1: '#070c18', sky2: '#1b2a45', sky3: '#3b5680', accent: '#9ecbff', accent2: '#ff6b8b' },
      fw: ['#9ecbff', '#ff6b8b', '#ffffff', '#c9a7ff', '#ffe08a']
    },
    {
      id: 'sydney', group: 'global', region: '澳洲', shortName: '雪梨', name: '雪梨', en: 'Sydney',
      offset: 11, lon: 151.21, lat: -33.87,
      landmark: '雪梨歌劇院 × 港灣大橋',
      desc: '全球大城市裡最早迎接新年，港灣大橋上的煙火像瀑布一樣傾瀉而下。',
      theme: { sky1: '#050f26', sky2: '#0f3566', sky3: '#2a6fa6', accent: '#ffb85c', accent2: '#5ee0ff' },
      fw: ['#ffb85c', '#5ee0ff', '#ffffff', '#ff7aa8', '#ffe38a']
    }
  ];
  const cityById = (id) => CITIES.find((c) => c.id === id) || CITIES[0];

  /* ---------------------------------------------------------
     3. 地標剪影（純 SVG，viewBox 1200 x 400，主地標放右半邊）
     平常用夜景照片；照片載不到時，才用這些剪影頂替
     --------------------------------------------------------- */
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildings(r, opts) {
    const { cls = 'sil', minH = 50, maxH = 150, ground = 400, winP = 0.16, from = 0, to = 1200, minW = 30, maxW = 80 } = opts;
    let out = '';
    let x = from;
    while (x < to) {
      const w = Math.round(minW + r() * (maxW - minW));
      const h = Math.round(minH + r() * (maxH - minH));
      const y = ground - h;
      out += `<rect class="${cls}" x="${x}" y="${y}" width="${w + 1}" height="${h}"/>`;
      if (r() < 0.25) out += `<rect class="${cls}" x="${x + w / 2 - 1.5}" y="${y - 14}" width="3" height="14"/>`;
      for (let wy = y + 8; wy < ground - 8; wy += 12) {
        for (let wx = x + 5; wx < x + w - 6; wx += 9) {
          if (r() < winP) {
            const blink = r() < 0.08 ? ' blink' : '';
            out += `<rect class="win${blink}" x="${wx}" y="${wy}" width="4" height="5" opacity="${(0.35 + r() * 0.55).toFixed(2)}"/>`;
          }
        }
      }
      x += w + Math.round(r() * 6);
    }
    return out;
  }

  const waterDefs = (c1, c2) => `<linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

  function shimmerLines(r, y0, y1, n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      s += `<rect class="shimmer" style="animation-delay:${(r() * 3).toFixed(2)}s" x="${Math.round(r() * 1150)}" y="${Math.round(y0 + r() * (y1 - y0))}" width="${Math.round(20 + r() * 70)}" height="1.6"/>`;
    }
    return s;
  }

  const LANDMARKS = {
    sydney(r) {
      let s = `<defs>${waterDefs('#0b2a4f', '#020814')}</defs>`;
      s += buildings(r, { cls: 'sil-far', minH: 60, maxH: 170, ground: 352, winP: 0.12, from: 0, to: 1200 });
      // 港灣大橋
      const P0 = 260, P2 = 640, deckY = 300;
      s += `<rect class="sil" x="0" y="${deckY}" width="700" height="7"/>`;
      s += `<path class="sil" d="M${P0 - 40},352 L${P0 - 40},240 L${P0},240 L${P0},352 Z M${P2},352 L${P2},240 L${P2 + 40},240 L${P2 + 40},352 Z"/>`;
      s += `<path class="sil-stroke" stroke-width="10" d="M${P0},${deckY} Q${(P0 + P2) / 2},140 ${P2},${deckY}"/>`;
      s += `<path class="sil-stroke" stroke-width="5" d="M${P0},${deckY} Q${(P0 + P2) / 2},185 ${P2},${deckY}"/>`;
      const archY = (x, c) => { const t = (x - P0) / (P2 - P0); return (1 - t) * (1 - t) * deckY + 2 * (1 - t) * t * c + t * t * deckY; };
      for (let x = P0 + 16; x < P2 - 10; x += 16) {
        s += `<line class="sil-stroke" stroke-width="2" x1="${x}" y1="${archY(x, 185).toFixed(1)}" x2="${x}" y2="${deckY}"/>`;
      }
      for (let x = P0 + 10; x < P2; x += 22) {
        s += `<circle class="acc glow" cx="${x}" cy="${(archY(x, 140) - 3).toFixed(1)}" r="2.2"/>`;
      }
      // 歌劇院
      s += `<path class="sil" d="M770,352 L770,332 L1120,332 L1140,352 Z"/>`;
      const sail = (x, w, h) => `<path class="sail" d="M${x},332 Q${x + w * 0.18},${332 - h} ${x + w},${332 - h * 1.02} Q${x + w * 0.72},${332 - h * 0.42} ${x + w * 0.86},332 Z"/>` +
        `<path class="sail-rib" d="M${x + w * 0.3},332 Q${x + w * 0.45},${332 - h * 0.7} ${x + w * 0.95},${332 - h * 0.98}"/>`;
      s += sail(800, 120, 128) + sail(856, 100, 100) + sail(900, 82, 72);
      s += sail(955, 108, 112) + sail(1003, 90, 86) + sail(1040, 66, 58) + sail(1085, 42, 36);
      s += `<rect class="win" x="800" y="326" width="320" height="4" opacity=".7"/>`;
      // 海面
      s += `<rect class="water" x="0" y="352" width="1200" height="48"/>`;
      s += shimmerLines(r, 358, 396, 16);
      return s;
    },

    tokyo(r) {
      let s = `<defs><linearGradient id="tkGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff1e0"/><stop offset=".12" stop-color="#ff6a2b"/><stop offset=".3" stop-color="#ffe2c8"/>
        <stop offset=".42" stop-color="#ff5a1f"/><stop offset=".62" stop-color="#ffd2b0"/><stop offset=".75" stop-color="#ff5a1f"/><stop offset="1" stop-color="#c2360e"/>
      </linearGradient></defs>`;
      s += buildings(r, { cls: 'sil-far', minH: 70, maxH: 190, winP: 0.1 });
      s += buildings(r, { cls: 'sil', minH: 30, maxH: 110, winP: 0.18 });
      const cx = 880;
      s += `<g class="glow">`;
      s += `<path fill="url(#tkGrad)" fill-rule="evenodd" d="M${cx - 100},400 L${cx - 14},140 L${cx + 14},140 L${cx + 100},400 L${cx + 52},400 Q${cx},300 ${cx - 52},400 Z"/>`;
      s += `<rect fill="#ff7a45" x="${cx - 60}" y="262" width="120" height="18" rx="2"/>`;
      s += `<rect fill="#fff4e6" x="${cx - 56}" y="267" width="112" height="5" opacity=".9"/>`;
      s += `<rect fill="#ff7a45" x="${cx - 27}" y="160" width="54" height="12" rx="2"/>`;
      s += `<rect fill="#fff4e6" x="${cx - 24}" y="164" width="48" height="3" opacity=".9"/>`;
      s += `<rect fill="#ff6a2b" x="${cx - 5}" y="70" width="10" height="72"/>`;
      s += `<rect fill="#ffe2c8" x="${cx - 2}" y="18" width="4" height="54"/>`;
      s += `</g>`;
      for (let y = 300; y < 390; y += 30) {
        const k = (400 - y) / 260; const half = 100 - 86 * k;
        const k2 = (400 - y - 30) / 260; const half2 = 100 - 86 * k2;
        s += `<path class="lattice" d="M${cx - half},${y} L${cx - half2 + 30},${y + 30} M${cx + half},${y} L${cx + half2 - 30},${y + 30}"/>`;
      }
      for (let y = 180; y < 262; y += 20) {
        const half = 100 - 86 * ((400 - y) / 260);
        s += `<path class="lattice" d="M${cx - half},${y} L${cx + half},${y + 20} M${cx + half},${y} L${cx - half},${y + 20}"/>`;
      }
      s += `<circle fill="#fff" cx="${cx}" cy="18" r="3" class="glow"/>`;
      return s;
    },

    kawaguchiko(r) {
      let s = `<defs>
        <linearGradient id="fujiSnow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fffdf8" stop-opacity=".95"/>
          <stop offset="65%" stop-color="#dce8ff" stop-opacity=".72"/>
          <stop offset="100%" stop-color="#9cb4dc" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="lakeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b132b" stop-opacity=".88"/>
          <stop offset="100%" stop-color="#050814" stop-opacity=".98"/>
        </linearGradient>
      </defs>`;
      s += `<path class="sil-far" d="M0,320 Q160,275 330,305 Q510,270 670,315 L670,330 L0,330 Z" opacity=".75"/>`;
      s += buildings(r, { cls: 'sil', minH: 18, maxH: 46, ground: 326, from: 20, to: 520, minW: 26, maxW: 54, winP: 0.28 });
      const fx = 900;
      s += `<path class="sil" d="M${fx - 310},326 Q${fx - 135},242 ${fx - 42},106 L${fx + 42},106 Q${fx + 135},242 ${fx + 310},326 Z"/>`;
      s += `<path fill="url(#fujiSnow)" d="M${fx - 42},106 L${fx + 42},106 Q${fx + 74},154 ${fx + 102},186 L${fx + 66},170 L${fx + 34},196 L${fx + 2},174 L${fx - 30},198 L${fx - 64},172 L${fx - 102},186 Q${fx - 74},154 ${fx - 42},106 Z"/>`;
      const tx = 612;
      s += `<path class="sil" d="M${tx - 32},284 L${tx + 32},284 L${tx + 28},290 L${tx - 28},290 Z"/>`;
      s += `<rect class="sil" x="${tx - 22}" y="294" width="44" height="4"/>`;
      s += `<rect class="sil" x="${tx - 16}" y="288" width="5" height="38"/>`;
      s += `<rect class="sil" x="${tx + 11}" y="288" width="5" height="38"/>`;
      s += `<rect class="acc glow" x="${tx - 26}" y="284" width="52" height="2.2" opacity=".75"/>`;
      s += `<rect fill="url(#lakeGrad)" x="0" y="326" width="1200" height="74"/>`;
      s += `<path class="sil-far" opacity=".42" d="M${fx - 260},326 Q${fx - 115},360 ${fx - 34},396 L${fx + 34},396 Q${fx + 115},360 ${fx + 260},326 Z"/>`;
      s += `<path fill="#fff4d8" opacity=".16" d="M${fx - 34},396 L${fx + 34},396 L${fx + 68},372 L${fx - 68},372 Z"/>`;
      s += shimmerLines(r, 332, 392, 18);
      for (let i = 0; i < 6; i++) {
        const lx = 180 + i * 155 + (r() * 40 - 20);
        s += `<circle class="acc glow" cx="${lx.toFixed(1)}" cy="${(332 + (i % 2) * 5).toFixed(1)}" r="2.2" opacity=".7"/>`;
      }
      return s;
    },

    kaohsiung(r) {
      let s = `<defs>
        <radialGradient id="edaWheelGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffd078" stop-opacity=".34"/>
          <stop offset="55%" stop-color="#ff82a9" stop-opacity=".14"/>
          <stop offset="100%" stop-color="#ff82a9" stop-opacity="0"/>
        </radialGradient>
      </defs>`;
      // Rolling hill silhouettes in background (Guanyin / Dashu hills)
      s += `<path class="sil-far" d="M0,348 Q190,290 420,322 Q650,285 880,318 Q1060,296 1200,330 L1200,400 L0,400 Z" opacity=".72"/>`;
      s += buildings(r, { cls: 'sil', minH: 20, maxH: 52, ground: 356, from: 20, to: 590, minW: 26, maxW: 52, winP: 0.34 });

      // European-style Royal Castle (x=635..825)
      const cx = 730;
      s += `<rect class="sil" x="${cx - 88}" y="294" width="176" height="72"/>`;
      s += `<rect class="sil" x="${cx - 56}" y="266" width="112" height="32"/>`;
      // Side & central spires
      const towers = [[cx - 76, 250, 26], [cx - 34, 224, 24], [cx, 198, 28], [cx + 34, 224, 24], [cx + 76, 250, 26]];
      towers.forEach(([tx, ty, tw]) => {
        s += `<rect class="sil" x="${tx - tw / 2}" y="${ty}" width="${tw}" height="${366 - ty}"/>`;
        s += `<polygon class="sil" points="${tx - tw / 2 - 4},${ty} ${tx},${ty - 34} ${tx + tw / 2 + 4},${ty}"/>`;
        s += `<circle class="acc glow" cx="${tx}" cy="${ty - 36}" r="2.2"/>`;
      });
      // Castle warm arched windows & roofline lights
      for (let wx = cx - 72; wx <= cx + 64; wx += 22) {
        s += `<rect class="win" x="${wx}" y="310" width="7" height="14" rx="3.5" opacity=".78"/>`;
      }
      s += `<rect class="acc glow" x="${cx - 88}" y="294" width="176" height="2" opacity=".75"/>`;
      s += `<rect class="acc2 glow2" x="${cx - 56}" y="266" width="112" height="2" opacity=".7"/>`;

      // Iconic E-DA Ferris Wheel (centered at 985, 206, r=104)
      const wx = 985, wy = 206, rad = 104;
      s += `<circle cx="${wx}" cy="${wy}" r="134" fill="url(#edaWheelGlow)"/>`;
      // A-frame legs
      s += `<line class="sil-stroke" x1="${wx}" y1="${wy}" x2="${wx - 58}" y2="366" stroke-width="6"/>`;
      s += `<line class="sil-stroke" x1="${wx}" y1="${wy}" x2="${wx + 58}" y2="366" stroke-width="6"/>`;
      s += `<line class="sil-stroke" x1="${wx - 42}" y1="322" x2="${wx + 42}" y2="322" stroke-width="3"/>`;
      // Rotating wheel rim, spokes & illuminated gondolas
      s += `<g class="eda-spin" style="transform-origin:${wx}px ${wy}px">`;
      s += `<circle class="acc-stroke glow" cx="${wx}" cy="${wy}" r="${rad}" stroke-width="3.2"/>`;
      s += `<circle class="acc2-stroke glow2" cx="${wx}" cy="${wy}" r="${rad - 12}" stroke-width="1.5" opacity=".82"/>`;
      s += `<circle class="acc-stroke" cx="${wx}" cy="${wy}" r="36" stroke-width="1.2" opacity=".55"/>`;
      const spokes = 20;
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        const x2 = wx + Math.cos(a) * rad, y2 = wy + Math.sin(a) * rad;
        s += `<line stroke="rgba(255,222,164,.38)" stroke-width="1.1" x1="${wx}" y1="${wy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
        const col = i % 3 === 0 ? '#ffd078' : (i % 3 === 1 ? '#ff82a9' : '#9ee6ff');
        s += `<circle fill="${col}" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.4"/>`;
      }
      s += `</g>`;
      s += `<circle class="sil" cx="${wx}" cy="${wy}" r="11"/>`;
      s += `<circle class="acc glow" cx="${wx}" cy="${wy}" r="5"/>`;
      // Ground plaza
      s += `<rect class="sil" x="0" y="362" width="1200" height="38"/>`;
      for (let i = 0; i < 12; i++) {
        const lx = 580 + i * 52;
        s += `<circle class="acc glow" cx="${lx}" cy="364" r="2.2" opacity=".68"/>`;
      }
      return s;
    },

    tamsui(r) {
      let s = `<defs>
        <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1a36" stop-opacity=".9"/>
          <stop offset="100%" stop-color="#050914" stop-opacity=".99"/>
        </linearGradient>
      </defs>`;
      // Distant Guanyin Mountain silhouette (left/mid)
      s += `<path class="sil-far" d="M0,324 Q140,266 280,286 Q410,248 560,294 Q680,278 820,324 Z" opacity=".78"/>`;
      // Twin-bank town skylines (Bali left, Tamsui right edge)
      s += buildings(r, { cls: 'sil', minH: 14, maxH: 42, ground: 324, from: 10, to: 470, minW: 24, maxW: 48, winP: 0.34 });
      s += buildings(r, { cls: 'sil', minH: 18, maxH: 50, ground: 324, from: 1060, to: 1195, minW: 22, maxW: 40, winP: 0.42 });

      // Iconic Danjiang Cable-Stayed Bridge (淡江大橋 / 跨河斜張橋)
      const px = 885, topY = 122, deckY = 302;
      // Stay cables fanning smoothly left & right
      for (let i = 1; i <= 10; i++) {
        const lx = px - 24 - i * 31;
        const rx = px + 24 + i * 27;
        const ay = topY + 12 + i * 8;
        s += `<line stroke="rgba(255,216,142,.42)" stroke-width="1.2" x1="${px}" y1="${ay}" x2="${lx}" y2="${deckY}"/>`;
        if (rx < 1190) {
          s += `<line stroke="rgba(130,224,255,.38)" stroke-width="1.2" x1="${px}" y1="${ay}" x2="${rx}" y2="${deckY}"/>`;
        }
      }
      // Sculptural single asymmetrical pylon
      s += `<path class="sil" d="M${px - 14},324 L${px - 5},${topY} L${px + 6},${topY} L${px + 18},324 Z"/>`;
      s += `<path class="acc-stroke glow" d="M${px - 4},${topY + 4} L${px + 5},${topY + 4}" stroke-width="3"/>`;
      s += `<circle class="acc glow" cx="${px}" cy="${topY - 2}" r="3.5"/>`;
      // Bridge deck & warm lamps
      s += `<rect class="sil" x="490" y="${deckY}" width="710" height="8"/>`;
      s += `<rect class="acc glow" x="490" y="${deckY}" width="710" height="2" opacity=".72"/>`;
      for (let lx = 520; lx <= 1180; lx += 36) {
        s += `<circle class="acc" cx="${lx}" cy="${deckY - 4}" r="1.8" opacity=".82"/>`;
      }
      // Bridge piers
      [580, 730, 1040].forEach((bx) => {
        s += `<rect class="sil" x="${bx - 5}" y="${deckY + 8}" width="10" height="18"/>`;
      });

      // Wide Tamsui River water + reflections
      s += `<rect fill="url(#riverGrad)" x="0" y="324" width="1200" height="76"/>`;
      // Inverted subtle bridge pylon reflection
      s += `<path fill="rgba(255,214,142,.14)" d="M${px - 10},326 L${px + 10},326 L${px + 4},392 L${px - 4},392 Z"/>`;
      s += shimmerLines(r, 330, 394, 24);
      // Waterfront warm lights along both banks
      for (let i = 0; i < 10; i++) {
        const rx = 120 + i * 112;
        s += `<circle class="acc2 glow2" cx="${rx}" cy="${328 + (i % 2) * 3}" r="2" opacity=".68"/>`;
      }
      return s;
    },

    taipei(r) {
      let s = `<defs><linearGradient id="tpGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#0c3b45"/><stop offset=".5" stop-color="#1f6b6e"/><stop offset="1" stop-color="#0a2f38"/>
      </linearGradient></defs>`;
      s += buildings(r, { cls: 'sil-far', minH: 60, maxH: 170, winP: 0.1 });
      s += buildings(r, { cls: 'sil', minH: 25, maxH: 100, winP: 0.2 });
      const cx = 900;
      s += `<g fill="url(#tpGrad)">`;
      s += `<path d="M${cx - 48},400 L${cx - 48},330 L${cx + 48},330 L${cx + 48},400 Z"/>`;
      s += `<path d="M${cx - 40},330 L${cx - 24},262 L${cx + 24},262 L${cx + 40},330 Z"/>`;
      let y = 262;
      for (let i = 0; i < 8; i++) {
        const yt = y - 22;
        s += `<path d="M${cx - 22},${y} L${cx - 29},${yt} L${cx + 29},${yt} L${cx + 22},${y} Z"/>`;
        y = yt;
      }
      s += `<path d="M${cx - 12},${y} L${cx - 10},${y - 26} L${cx + 10},${y - 26} L${cx + 12},${y} Z"/>`;
      s += `<rect x="${cx - 6}" y="${y - 40}" width="12" height="14"/>`;
      s += `</g>`;
      s += `<rect class="acc glow" x="${cx - 1.5}" y="10" width="3" height="${y - 50}"/>`;
      // 每節燈帶
      let yy = 262;
      for (let i = 0; i < 8; i++) {
        yy -= 22;
        s += `<rect class="band" x="${cx - 29}" y="${yy}" width="58" height="2.4"/>`;
        s += `<rect class="win" x="${cx - 18}" y="${yy + 6}" width="36" height="1.4" opacity=".55"/>`;
        s += `<rect class="win" x="${cx - 18}" y="${yy + 12}" width="36" height="1.4" opacity=".35"/>`;
      }
      s += `<circle class="band" cx="${cx}" cy="298" r="9"/>`;
      s += `<circle class="sil" cx="${cx}" cy="298" r="5"/>`;
      s += `<rect class="band" x="${cx - 48}" y="328" width="96" height="2"/>`;
      // 探照光束
      s += `<line class="beam" x1="${cx - 60}" y1="400" x2="${cx - 220}" y2="40"/>`;
      s += `<line class="beam" style="animation-delay:-3s" x1="${cx + 60}" y1="400" x2="${cx + 220}" y2="40"/>`;
      return s;
    },

    dubai(r) {
      let s = `<defs><linearGradient id="dbGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#2a1a10"/><stop offset=".45" stop-color="#6b4a2a"/><stop offset="1" stop-color="#1d120a"/>
      </linearGradient><linearGradient id="dbSail" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff5dc" stop-opacity=".9"/><stop offset="1" stop-color="#ffd166" stop-opacity=".35"/>
      </linearGradient></defs>`;
      s += buildings(r, { cls: 'sil-far', minH: 50, maxH: 200, winP: 0.12, to: 760 });
      s += buildings(r, { cls: 'sil', minH: 25, maxH: 110, winP: 0.18 });
      const cx = 860;
      const tiers = [[46, 50], [38, 48], [31, 45], [25, 42], [19, 38], [14, 34], [10, 30], [6.5, 26], [4, 22]];
      let y = 400;
      s += `<g fill="url(#dbGrad)">`;
      tiers.forEach(([hw, h], i) => {
        const off = i % 2 ? 3 : -3;
        s += `<rect x="${cx - hw + off}" y="${y - h}" width="${hw * 2}" height="${h + 1}"/>`;
        y -= h;
      });
      s += `<path d="M${cx - 3},${y} L${cx},2 L${cx + 3},${y} Z"/>`;
      s += `</g>`;
      s += `<rect class="acc glow" x="${cx - 1}" y="${y}" width="2" height="${400 - y}" opacity=".9"/>`;
      let yy = 400;
      tiers.forEach(([hw, h]) => {
        yy -= h;
        s += `<rect class="acc" x="${cx - hw + 4}" y="${yy + 3}" width="${hw * 2 - 8}" height="1.6" opacity=".6"/>`;
      });
      s += `<circle class="acc glow" cx="${cx}" cy="4" r="2.4"/>`;
      // 帆船飯店
      s += `<path class="sil" d="M1050,400 L1050,175 L1058,175 L1058,400 Z"/>`;
      s += `<path fill="url(#dbSail)" class="glow" d="M1060,400 L1060,190 Q1150,235 1172,400 Z"/>`;
      s += `<path class="sil" d="M1056,252 L1030,262 L1056,268 Z"/>`;
      // 沙丘
      s += `<path class="sil" d="M0,400 Q160,378 320,392 T640,386 T960,394 T1200,388 L1200,400 Z"/>`;
      return s;
    },

    london(r) {
      let s = `<defs>${waterDefs('#16253f', '#03060e')}</defs>`;
      s += buildings(r, { cls: 'sil-far', minH: 40, maxH: 140, ground: 372, winP: 0.1 });
      // 倫敦眼
      const ex = 790, ey = 228, R = 132;
      s += `<path class="sil" d="M${ex},${ey} L${ex - 30},372 L${ex - 20},372 L${ex},${ey + 30} L${ex + 20},372 L${ex + 30},372 Z"/>`;
      let eye = `<g class="eye-spin" style="transform-origin:${ex}px ${ey}px">`;
      eye += `<circle class="acc2-stroke glow2" cx="${ex}" cy="${ey}" r="${R}" stroke-width="3"/>`;
      eye += `<circle class="acc2-stroke" cx="${ex}" cy="${ey}" r="${R - 7}" stroke-width="1.2" opacity=".7"/>`;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        eye += `<line class="acc2-stroke" stroke-width=".8" opacity=".55" x1="${ex}" y1="${ey}" x2="${(ex + Math.cos(a) * (R - 7)).toFixed(1)}" y2="${(ey + Math.sin(a) * (R - 7)).toFixed(1)}"/>`;
      }
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        eye += `<circle class="acc2" cx="${(ex + Math.cos(a) * (R + 4)).toFixed(1)}" cy="${(ey + Math.sin(a) * (R + 4)).toFixed(1)}" r="3"/>`;
      }
      eye += `</g>`;
      s += eye + `<circle class="sil" cx="${ex}" cy="${ey}" r="9"/>`;
      // 國會大廈
      s += `<rect class="sil" x="1010" y="300" width="190" height="72"/>`;
      for (let x = 1016; x < 1200; x += 26) s += `<path class="sil" d="M${x},300 L${x},284 L${x + 4},276 L${x + 8},284 L${x + 8},300 Z"/>`;
      s += `<rect class="sil" x="1150" y="222" width="44" height="80"/><path class="sil" d="M1150,222 L1172,196 L1194,222 Z"/>`;
      for (let x = 1020; x < 1196; x += 12) s += `<rect class="win" x="${x}" y="318" width="4" height="8" opacity=".55"/><rect class="win" x="${x}" y="342" width="4" height="8" opacity=".4"/>`;
      // 大笨鐘
      const bx = 960;
      s += `<path class="sil" d="M${bx - 18},372 L${bx - 18},150 L${bx + 18},150 L${bx + 18},372 Z"/>`;
      s += `<path class="sil" d="M${bx - 24},150 L${bx - 24},100 L${bx + 24},100 L${bx + 24},150 Z"/>`;
      s += `<path class="sil" d="M${bx - 20},100 L${bx - 20},72 L${bx + 20},72 L${bx + 20},100 Z"/>`;
      s += `<path class="sil" d="M${bx - 22},72 L${bx},16 L${bx + 22},72 Z"/>`;
      s += `<line class="sil-stroke" stroke-width="2" x1="${bx}" y1="16" x2="${bx}" y2="4"/>`;
      s += `<circle class="clock-face" cx="${bx}" cy="125" r="17"/>`;
      s += `<line stroke="#3a2a10" stroke-width="2" stroke-linecap="round" x1="${bx}" y1="125" x2="${bx}" y2="112"/>`;
      s += `<line stroke="#3a2a10" stroke-width="2.4" stroke-linecap="round" x1="${bx}" y1="125" x2="${bx}" y2="116"/>`;
      for (let i = 0; i < 3; i++) s += `<rect class="win" x="${bx - 14 + i * 11}" y="80" width="6" height="14" rx="3" opacity=".8"/>`;
      for (let y = 165; y < 365; y += 16) s += `<rect class="win" x="${bx - 8}" y="${y}" width="3" height="8" opacity=".5"/><rect class="win" x="${bx + 5}" y="${y}" width="3" height="8" opacity=".5"/>`;
      // 泰晤士河
      s += `<rect class="water" x="0" y="372" width="1200" height="28"/>`;
      s += shimmerLines(r, 376, 396, 12);
      return s;
    },

    newyork(r) {
      let s = `<defs><radialGradient id="ballGrad" cx=".35" cy=".35" r=".7">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#bff7ff"/><stop offset="1" stop-color="#5a7bff"/>
      </radialGradient></defs>`;
      s += buildings(r, { cls: 'sil-far', minH: 90, maxH: 230, winP: 0.14 });
      s += buildings(r, { cls: 'sil', minH: 40, maxH: 140, winP: 0.2 });
      // 帝國大廈
      const ex = 800;
      s += `<path class="sil" d="M${ex - 60},400 L${ex - 60},265 L${ex - 40},265 L${ex - 40},240 L${ex + 40},240 L${ex + 40},265 L${ex + 60},265 L${ex + 60},400 Z"/>`;
      s += `<path class="sil" d="M${ex - 30},240 L${ex - 30},150 L${ex + 30},150 L${ex + 30},240 Z"/>`;
      s += `<path class="sil" d="M${ex - 18},150 L${ex - 18},118 L${ex + 18},118 L${ex + 18},150 Z"/>`;
      s += `<path class="acc glow" d="M${ex - 10},118 L${ex - 10},92 L${ex + 10},92 L${ex + 10},118 Z"/>`;
      s += `<path class="acc2 glow2" d="M${ex - 5},92 L${ex - 5},70 L${ex + 5},70 L${ex + 5},92 Z"/>`;
      s += `<path class="sil" d="M${ex - 2},70 L${ex},8 L${ex + 2},70 Z"/>`;
      for (let y = 160; y < 395; y += 10) s += `<rect class="win" x="${ex - 22}" y="${y}" width="44" height="1.5" opacity="${y < 240 ? 0.4 : 0.25}"/>`;
      // 一號時報廣場大樓 + 水晶球
      const tx = 1010;
      s += `<rect class="sil" x="${tx - 34}" y="150" width="68" height="250"/>`;
      const bbColors = ['#ff6ad5', '#6af2ff', '#fff36a', '#8c7bff', '#ff8a5c', '#7dffb0'];
      for (let i = 0; i < 5; i++) {
        s += `<rect class="bb glow" fill="${bbColors[i]}" x="${tx - 30}" y="${172 + i * 44}" width="60" height="34" rx="2" opacity=".85" style="animation-delay:${i * 0.4}s"/>`;
      }
      s += `<text x="${tx}" y="166" text-anchor="middle" font-size="16" font-weight="900" class="acc glow" font-family="system-ui, sans-serif">2027</text>`;
      s += `<rect class="sil" x="${tx - 2}" y="68" width="4" height="76"/>`;
      s += `<rect class="sil" x="${tx - 10}" y="144" width="20" height="6" rx="1"/>`;
      s += `<rect class="acc2" x="${tx - 8}" y="144" width="16" height="1.5" opacity=".7"/>`;
      s += `<g id="nyBall" class="ball">`;
      s += `<circle cx="${tx}" cy="80" r="19" fill="rgba(185,242,255,.2)"/>`;
      s += `<circle fill="url(#ballGrad)" cx="${tx}" cy="80" r="12.5" stroke="rgba(255,255,255,.85)" stroke-width=".9"/>`;
      s += `<ellipse cx="${tx}" cy="80" rx="11.5" ry="4.2" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".7"/>`;
      s += `<ellipse cx="${tx}" cy="80" rx="4.8" ry="11.5" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".7"/>`;
      s += `<circle cx="${tx - 4}" cy="75" r="2.8" fill="#ffffff" opacity=".85"/>`;
      s += `</g>`;
      // 旁邊的霓虹看板大樓
      s += `<rect class="sil" x="1080" y="210" width="120" height="190"/>`;
      for (let i = 0; i < 4; i++) {
        s += `<rect class="bb" fill="${bbColors[(i + 2) % 6]}" x="1088" y="${226 + i * 40}" width="100" height="26" rx="2" opacity=".75" style="animation-delay:${i * 0.7}s"/>`;
      }
      s += `<rect class="sil" x="880" y="250" width="86" height="150"/>`;
      for (let i = 0; i < 3; i++) s += `<rect class="bb" fill="${bbColors[(i + 4) % 6]}" x="888" y="${262 + i * 40}" width="70" height="28" rx="2" opacity=".7" style="animation-delay:${i * 0.5 + 0.3}s"/>`;
      return s;
    }
  };

  const skylineCache = {};
  function skylineSVG(c) {
    if (!skylineCache[c.id]) {
      const r = rng(CITIES.indexOf(c) * 977 + 2027);
      skylineCache[c.id] = `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMaxYMax slice" xmlns="http://www.w3.org/2000/svg"><g class="lm">${LANDMARKS[c.id](r)}</g></svg>`;
    }
    return skylineCache[c.id];
  }

  function buildStars() {
    const svg = $('#stars');
    const r = rng(7);
    let s = '';
    const n = SMALL ? 70 : 130;
    for (let i = 0; i < n; i++) {
      s += `<circle cx="${(r() * 1200).toFixed(1)}" cy="${(r() * 330).toFixed(1)}" r="${(0.5 + r() * 1.4).toFixed(2)}" opacity="${(0.35 + r() * 0.6).toFixed(2)}" style="--d:${(2 + r() * 4).toFixed(1)}s;--dl:${(-r() * 5).toFixed(1)}s"/>`;
    }
    svg.innerHTML = s;
  }

  /* ---------------------------------------------------------
     4. 簡化世界地圖（等距圓柱投影，經度 -180~180、緯度 85~-60）
     --------------------------------------------------------- */
  const LAND = [
    // 北美洲
    [[-168, 65], [-162, 70], [-150, 71], [-140, 70], [-125, 71], [-110, 72], [-95, 72], [-82, 73], [-75, 68], [-65, 62], [-58, 55], [-55, 50], [-60, 46], [-66, 44], [-70, 42], [-74, 40], [-76, 36], [-81, 31], [-80, 26], [-82, 25], [-84, 30], [-90, 29.5], [-97, 27], [-97, 21], [-92, 18.5], [-87, 21], [-88, 16], [-84, 11], [-79, 9], [-77, 8], [-82, 8], [-86, 12], [-92, 15], [-98, 16], [-105, 20], [-110, 24], [-112, 29], [-115, 31], [-117, 33], [-121, 36], [-124, 41], [-124, 47], [-127, 51], [-132, 55], [-140, 59.5], [-150, 61], [-158, 58], [-164, 60], [-166, 63]],
    // 格陵蘭
    [[-55, 60], [-44, 60], [-36, 65], [-22, 70], [-18, 77], [-24, 82], [-40, 83.5], [-58, 82], [-70, 78], [-62, 75], [-56, 70], [-52, 65]],
    // 冰島
    [[-24, 64], [-14, 64.5], [-14, 66], [-20, 66.5], [-24, 65.5]],
    // 南美洲
    [[-77, 8], [-72, 12], [-64, 10.5], [-58, 7], [-52, 5], [-44, -2], [-35, -6], [-38, -13], [-40, -22], [-47, -25], [-49, -29], [-53, -34], [-58, -38], [-63, -41], [-66, -46], [-68, -51], [-70, -55], [-74, -52], [-75, -46], [-73, -38], [-71.5, -30], [-70, -18], [-75, -15], [-79, -8], [-81, -4], [-80, 0], [-78, 3]],
    // 歐亞大陸
    [[-9.5, 36.5], [-9, 43], [-2, 43.5], [-1.5, 46.5], [-4.5, 48.3], [1.5, 50.5], [4.5, 53], [8, 54], [8.5, 57], [10.5, 57.5], [12.5, 56], [11, 59], [5.5, 59], [5, 62], [12, 66], [17, 69], [22, 70.5], [28, 71], [33, 69.5], [40, 67], [44, 68.5], [53, 68.5], [60, 69.5], [68, 71], [72, 72.5], [80, 73], [90, 75], [100, 77], [112, 76], [120, 73], [130, 71.5], [140, 72.5], [150, 71], [160, 70], [170, 69.5], [180, 66.5], [180, 64.5], [176, 62], [170, 60], [164, 58], [162, 55], [156, 51], [156, 57], [150, 59], [143, 59], [137, 54], [140, 48], [135, 43], [131, 42.5], [129, 36], [126.5, 34.5], [126, 37.5], [124.5, 40], [121.5, 40.8], [118, 39], [119.5, 37], [122.5, 37], [120, 34], [121.8, 31], [121.5, 28.5], [119.5, 25.5], [116.5, 23], [113, 22], [109.5, 21.5], [108, 21.5], [106.5, 19], [108.8, 15.5], [109, 11.5], [106.5, 9], [104.8, 8.6], [104.8, 10.5], [102.5, 12], [100.5, 13.5], [99.2, 10], [100.3, 6.5], [103.4, 3.6], [104, 1.4], [101, 2.8], [98.5, 8], [98.4, 14.5], [97.6, 16.5], [94.5, 16], [94, 19.5], [91.8, 22.4], [89, 21.8], [87, 21.3], [86.5, 20], [84, 18], [80.3, 15.5], [80, 10.5], [77.5, 8], [76, 10], [73.5, 16], [72.8, 21], [70, 21], [68.5, 23.5], [66.5, 25.5], [61.5, 25.2], [57.3, 25.8], [56.5, 27.1], [54, 26.6], [51.3, 27.9], [50, 29.9], [48, 30], [48.4, 28.5], [49.8, 26.5], [51, 26], [51.6, 25.2], [52.2, 24.2], [54.5, 24.2], [56, 24.9], [56.3, 25.9], [56.6, 24.4], [57.5, 23.7], [59.8, 22.5], [57.8, 19], [55, 17], [52, 16], [48.5, 14], [45, 12.7], [43.4, 12.6], [42.6, 15], [40.8, 19.5], [38.5, 22.5], [36.5, 26], [34.6, 28.2], [32.6, 29.9], [32.5, 31.2], [34.3, 31.3], [35.5, 33.5], [36, 35.8], [32.8, 36.1], [30, 36.3], [27.3, 37], [26.3, 39.4], [28.5, 41], [26, 40.8], [23.8, 38], [22.5, 36.5], [21.2, 37.8], [19.4, 41.8], [16, 43.5], [13.6, 45.6], [12.3, 44.4], [16, 41.5], [18.4, 40.2], [16, 38], [15.7, 40], [12.5, 41.8], [10.5, 43], [8.7, 44.4], [6, 43.1], [3.2, 43.2], [3.2, 41.9], [0.8, 41], [-0.3, 39.5], [0.2, 38.7], [-0.7, 37.6], [-2.1, 36.7], [-4.5, 36.6], [-5.6, 36]],
    // 英國
    [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-1.5, 55], [-2, 57.7], [-3, 58.6], [-5, 58.6], [-6.2, 56.7], [-5, 55], [-3.2, 54.1], [-4.8, 53.3], [-4.2, 52], [-5.3, 51.7]],
    // 愛爾蘭
    [[-10, 51.7], [-6, 52.2], [-6, 54.6], [-8, 55.2], [-10, 54.1]],
    // 非洲
    [[-17, 21], [-16.8, 14.5], [-15, 11], [-12.5, 7.8], [-7.5, 4.4], [-2, 4.8], [2.5, 6.3], [6, 4.3], [9.5, 3.5], [9.5, 1], [12, -5], [13.5, -11], [12, -17], [14.5, -23], [17, -30], [18.3, -34.3], [22, -34], [26, -33.8], [30.5, -31], [32.8, -26], [35.5, -24], [35, -19], [40.5, -15], [40, -10], [39.4, -5], [41.5, -1.5], [44, 1.5], [48.5, 5.5], [51.2, 11.5], [44, 10.5], [43.2, 12.5], [39.5, 15.5], [37.4, 18.5], [36.5, 22], [35.5, 24], [33.6, 27.5], [32.3, 29.8], [31.3, 31.4], [28, 31], [25, 31.8], [20, 31], [19.8, 32.2], [15, 32.5], [11.3, 33.2], [10.1, 34.3], [11, 37], [9.5, 37.3], [3, 36.8], [-1, 35.3], [-5.8, 35.8], [-6.8, 34], [-9.6, 30.5], [-13, 27.6], [-14.5, 26], [-16.2, 23.5]],
    // 馬達加斯加
    [[44, -25], [47, -25.2], [50.3, -15.5], [49.3, -12], [44.5, -16.2], [43.3, -21.5]],
    // 日本
    [[130.2, 31.2], [131.5, 33.9], [133, 34], [135.2, 33.6], [137, 34.6], [139.8, 34.9], [140.9, 36], [141, 38.3], [142, 39.6], [141.4, 41.4], [140, 40.6], [139.8, 38.5], [138.5, 37.6], [136.7, 37], [135.8, 35.6], [133, 35.5], [131, 34.4], [129.8, 33.2]],
    [[140, 41.5], [141.3, 41.4], [143.2, 42], [145.5, 43.3], [144.5, 44.2], [141.8, 45.4], [141.5, 43.2], [140.2, 42.6]],
    // 台灣
    [[120.1, 23], [120.8, 21.9], [121.6, 23.6], [122, 25], [121.4, 25.3], [120.6, 24.6], [120.1, 23.6]],
    // 菲律賓
    [[120.2, 18.5], [122.3, 18.4], [122, 15.5], [124.2, 12.5], [126.3, 9.5], [125.5, 6.5], [122, 7], [123, 10.5], [121.8, 13.5], [119.8, 16]],
    // 蘇門答臘、爪哇
    [[95.2, 5.6], [98.5, 4], [103.5, -1], [106, -5.8], [104.5, -5.9], [101, -2.5], [97.5, 1.5]],
    [[105.5, -6.8], [111, -6.5], [114.5, -7.8], [110, -8.2], [106, -7.5]],
    // 婆羅洲
    [[109.5, 1.8], [113, 3.2], [117, 7], [119.2, 5], [118.5, 1.2], [116.5, -3.8], [114, -3.5], [110.5, -3], [109, -0.5]],
    // 蘇拉威西、新幾內亞
    [[119.5, -5.5], [120.5, 1], [125, 1.5], [121.5, -1], [123.3, -4.5], [121, -5]],
    [[131, -1.2], [137.5, -1.6], [141, -2.6], [146, -5], [150.5, -10.6], [146, -8.8], [141.2, -9.2], [138, -8.2], [135.2, -4.4], [132.6, -4]],
    // 澳洲
    [[113.5, -22], [116.5, -20.6], [121.5, -19.5], [123.5, -17], [126, -14.2], [129.5, -15], [130.8, -12.3], [133.5, -11.8], [136.8, -12.2], [135.8, -15], [139.5, -17.5], [141.5, -12.6], [142.5, -10.8], [143.8, -14.5], [145.5, -15], [146.3, -19], [149, -21.5], [153, -25.5], [153.6, -29], [152.5, -32.5], [150.2, -36.5], [148, -37.8], [144.5, -38.3], [141, -38.2], [138.5, -35.4], [137.5, -35.6], [136, -34.8], [134.5, -32.8], [131, -31.5], [126, -32.3], [123.5, -33.9], [119.5, -34.2], [115, -34.3], [115.5, -31], [114.9, -29], [113.5, -26], [114, -23.5]],
    // 塔斯馬尼亞
    [[144.6, -40.7], [148.3, -40.9], [148, -43.2], [146.8, -43.6], [145.2, -42.2]],
    // 紐西蘭
    [[172.7, -34.4], [174.6, -36.5], [176, -37.6], [178.5, -37.7], [177, -39.3], [175.5, -41.4], [174.5, -40], [173.8, -39.2], [174.4, -36.9]],
    [[172.7, -40.5], [174.3, -41.2], [173.2, -42.9], [171.2, -44.4], [169.3, -46.6], [166.5, -46], [168.3, -44], [170.5, -42.8]],
    // 斯里蘭卡、海南
    [[79.8, 9.8], [81.2, 8.6], [81.8, 7], [80.6, 5.9], [79.8, 7.2]],
    [[108.6, 19.2], [110.4, 20.1], [111, 19.6], [109.6, 18.2], [108.7, 18.5]]
  ];
  const MAP_W = 360, MAP_H = 145;
  const proj = (lon, lat) => [lon + 180, 85 - lat];
  const LABEL_POS = {
    sydney: { dx: 4, dy: 10, anchor: 'start' },
    kawaguchiko: { dx: 5, dy: -5, anchor: 'start' },
    tamsui: { dx: -6, dy: -4, anchor: 'end' },
    taipei: { dx: 6, dy: 2, anchor: 'start' },
    kaohsiung: { dx: -6, dy: 8, anchor: 'end' },
    dubai: { dx: 0, dy: -7, anchor: 'middle' },
    london: { dx: 0, dy: -7, anchor: 'middle' },
    newyork: { dx: 0, dy: -7, anchor: 'middle' }
  };
  const MAP_LABEL = {
    sydney: '雪梨', kawaguchiko: '河口湖', tamsui: '淡水', taipei: '台北', kaohsiung: '高雄',
    dubai: '杜拜', london: '倫敦', newyork: '紐約'
  };
  const RELAY_ORDER = ['sydney', 'kawaguchiko', 'taipei', 'dubai', 'london', 'newyork'];

  function buildMap() {
    const wrap = $('#worldMap');
    // 分成兩層：底層（陸地點陣，不會動）＋上層（午夜線、路線、光點，會動）
    // 這樣光點閃爍時，瀏覽器不用每一格都重畫整張點陣地圖，手機比較不燙、不卡
    let s = `<svg class="map-base" viewBox="0 0 ${MAP_W} ${MAP_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
    s += `<defs><pattern id="dotPat" width="2.2" height="2.2" patternUnits="userSpaceOnUse"><rect width="2.2" height="2.2" fill="rgba(255,255,255,.04)"/><circle cx="1.1" cy="1.1" r=".55" fill="rgba(255,255,255,.42)"/></pattern></defs>`;
    for (let lon = -150; lon <= 180; lon += 30) s += `<line class="graticule" x1="${lon + 180}" y1="0" x2="${lon + 180}" y2="${MAP_H}"/>`;
    for (let lat = 60; lat >= -45; lat -= 30) s += `<line class="graticule" x1="0" y1="${85 - lat}" x2="${MAP_W}" y2="${85 - lat}"/>`;
    s += `<line class="graticule" x1="0" y1="85" x2="${MAP_W}" y2="85" stroke-dasharray="2 2" opacity="1.6"/>`;
    LAND.forEach((poly) => {
      const d = poly.map(([lo, la], i) => { const [x, y] = proj(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('') + 'Z';
      s += `<path class="land-fill" d="${d}"/><path class="land" d="${d}"/>`;
    });
    s += `</svg><svg class="map-top" viewBox="0 0 ${MAP_W} ${MAP_H}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="八大跨年現場世界地圖，點城市光點可以切換">`;
    s += `<defs><linearGradient id="mnGrad" x1="0" x2="1"><stop offset="0" stop-color="#ff5d8f" stop-opacity="0"/><stop offset=".5" stop-color="#ff5d8f" stop-opacity=".22"/><stop offset="1" stop-color="#ff5d8f" stop-opacity="0"/></linearGradient></defs>`;
    // 午夜線
    s += `<g id="midnight"><rect x="-10" y="0" width="20" height="${MAP_H}" fill="url(#mnGrad)"/><line class="midnight" x1="0" y1="0" x2="0" y2="${MAP_H}"/><text class="midnight-label" x="2" y="7">此刻午夜</text></g>`;
    // 接力路線（依真實時區由東向西連線，不折返）
    for (let i = 0; i < RELAY_ORDER.length - 1; i++) {
      const c1 = cityById(RELAY_ORDER[i]);
      const c2 = cityById(RELAY_ORDER[i + 1]);
      const [x1, y1] = proj(c1.lon, c1.lat);
      const [x2, y2] = proj(c2.lon, c2.lat);
      const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.abs(x1 - x2) * 0.25 - 6;
      s += `<path class="route" d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}"/>`;
    }
    CITIES.forEach((c) => {
      const [x, y] = proj(c.lon, c.lat);
      const lp = LABEL_POS[c.id];
      s += `<g class="city-dot" data-city="${c.id}" tabindex="0" role="button" aria-label="切換到${c.name}">
        <circle class="hit" cx="${x}" cy="${y}" r="9"/>
        <circle class="halo" cx="${x}" cy="${y}" r="3.4"/>
        <circle class="ring" cx="${x}" cy="${y}" r="5.5"/>
        <circle class="core" cx="${x}" cy="${y}" r="2.4"/>
        <text x="${x + lp.dx}" y="${y + lp.dy}" text-anchor="${lp.anchor}">${MAP_LABEL[c.id]}</text>
      </g>`;
    });
    s += `</svg>`;
    wrap.innerHTML = s;
    wrap.querySelectorAll('.city-dot').forEach((g) => {
      g.addEventListener('click', () => setFocus(g.dataset.city, { burst: true }));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFocus(g.dataset.city, { burst: true }); }
      });
    });
  }

  /** 此刻地方平均太陽時為午夜的經度 */
  function midnightLon(t) {
    const d = new Date(t);
    const utcH = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    let lon = -utcH * 15;
    lon = ((lon + 180) % 360 + 360) % 360 - 180;
    return lon;
  }

  /* ---------------------------------------------------------
     5. 音效（Web Audio API 即時合成）
     --------------------------------------------------------- */
  const Sound = (() => {
    let ctx = null, master, sfxBus, ambBus, noiseBuf, pinkBuf;
    const state = { sfxOn: false, ambOn: false, sfxVol: 0.7, ambVol: 0.55 };
    let voices = 0;
    let amb = null;
    let ducked = false;

    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 5;
        comp.attack.value = 0.004; comp.release.value = 0.25;
        master = ctx.createGain(); master.gain.value = 0.9;
        master.connect(comp); comp.connect(ctx.destination);
        sfxBus = ctx.createGain(); sfxBus.gain.value = 0; sfxBus.connect(master);
        ambBus = ctx.createGain(); ambBus.gain.value = 0; ambBus.connect(master);
        // 白噪音
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const nd = noiseBuf.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        // 粉紅噪音（Paul Kellet 近似），做人群底噪
        pinkBuf = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
        const pd = pinkBuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < pd.length; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
          b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
          b6 = w * 0.115926;
        }
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }

    const volCurve = (v) => v * v;
    function applyVolumes() {
      if (!ctx) return;
      const t = ctx.currentTime;
      sfxBus.gain.setTargetAtTime(state.sfxOn ? volCurve(state.sfxVol) : 0, t, 0.05);
      ambBus.gain.setTargetAtTime(state.ambOn ? volCurve(state.ambVol) * 1.2 : 0, t, 0.25);
    }

    function noise(buf = noiseBuf, loop = false) {
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = loop;
      return src;
    }
    function panner(p) {
      if (ctx.createStereoPanner) { const n = ctx.createStereoPanner(); n.pan.value = clamp(p, -1, 1); return n; }
      return ctx.createGain();
    }
    const sfxReady = () => ctx && state.sfxOn && ctx.state !== 'closed';

    /** 煙火升空：帶通濾波噪音向上掃頻＋偶爾的哨音 */
    function launch(pan = 0, dur = 1.1, quiet = 1) {
      if (!sfxReady() || voices > 14) return;
      voices++;
      const t0 = ctx.currentTime;
      const src = noise();
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 5;
      bp.frequency.setValueAtTime(350, t0);
      bp.frequency.exponentialRampToValueAtTime(2800, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.32 * quiet, t0 + 0.08);
      g.gain.linearRampToValueAtTime(0.14 * quiet, t0 + dur * 0.8);
      g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
      const pn = panner(pan);
      src.connect(bp); bp.connect(g); g.connect(pn); pn.connect(sfxBus);
      src.start(t0, Math.random() * 1.2);
      src.stop(t0 + dur + 0.05);
      if (Math.random() < 0.4) {
        const o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(1100 + Math.random() * 300, t0);
        o.frequency.exponentialRampToValueAtTime(2600 + Math.random() * 600, t0 + dur);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.0001, t0);
        og.gain.linearRampToValueAtTime(0.05 * quiet, t0 + 0.1);
        og.gain.linearRampToValueAtTime(0.0001, t0 + dur);
        o.connect(og); og.connect(pn);
        o.start(t0); o.stop(t0 + dur + 0.05);
      }
      src.onended = () => { voices--; };
    }

    /** 爆炸：低頻悶響＋低通噪音主體＋高頻劈啪聲 */
    function boom(size = 1, pan = 0, quiet = 1) {
      if (!sfxReady() || voices > 18) return;
      voices++;
      const t0 = ctx.currentTime + 0.01;
      const pn = panner(pan); pn.connect(sfxBus);
      const body = noise();
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600 + 900 * size, t0);
      lp.frequency.exponentialRampToValueAtTime(260, t0 + 0.9);
      const bg = ctx.createGain();
      const len = 1.2 + size * 0.8;
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.exponentialRampToValueAtTime(0.95 * quiet * Math.min(1.3, size), t0 + 0.012);
      bg.gain.exponentialRampToValueAtTime(0.001, t0 + len);
      body.connect(lp); lp.connect(bg); bg.connect(pn);
      body.start(t0, Math.random()); body.stop(t0 + len + 0.05);

      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(120, t0);
      o.frequency.exponentialRampToValueAtTime(38, t0 + 0.45);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t0);
      og.gain.exponentialRampToValueAtTime(0.9 * quiet * Math.min(1.2, size), t0 + 0.01);
      og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.55);
      o.connect(og); og.connect(pn);
      o.start(t0); o.stop(t0 + 0.6);

      if (voices < 10) {
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
        hp.connect(pn);
        const n = Math.round(6 + 10 * size);
        for (let i = 0; i < n; i++) {
          const ct = t0 + 0.25 + Math.random() * 1.1;
          const c = noise();
          const cg = ctx.createGain();
          cg.gain.setValueAtTime(0.0001, ct);
          cg.gain.exponentialRampToValueAtTime(0.25 * quiet, ct + 0.002);
          cg.gain.exponentialRampToValueAtTime(0.001, ct + 0.035 + Math.random() * 0.03);
          c.connect(cg); cg.connect(hp);
          c.start(ct, Math.random() * 1.5); c.stop(ct + 0.08);
        }
      }
      body.onended = () => { voices--; };
    }

    /** 倒數嗶聲 */
    function tick(final = false) {
      if (!sfxReady()) return;
      const t0 = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.value = final ? 1320 : 880;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + (final ? 0.6 : 0.18));
      o.connect(g); g.connect(sfxBus);
      o.start(t0); o.stop(t0 + 0.7);
    }

    /** 人群歡呼的一波起伏：噪音經過人聲頻段濾波＋顫動 */
    function swell(level = 0.5, dur = 2.5, center = 1000) {
      if (!ctx || !amb) return;
      const t0 = ctx.currentTime;
      const src = noise(pinkBuf);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
      bp.frequency.value = center;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 4 + Math.random() * 4;
      const lfoG = ctx.createGain(); lfoG.gain.value = center * 0.12;
      lfo.connect(lfoG); lfoG.connect(bp.frequency);
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'peaking'; bp2.frequency.value = center * 2.4; bp2.gain.value = 6; bp2.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(level, t0 + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      const pn = panner(rand(-0.7, 0.7));
      src.connect(bp); bp.connect(bp2); bp2.connect(g); g.connect(pn); pn.connect(ambBus);
      src.start(t0, Math.random() * 4); src.stop(t0 + dur + 0.1);
      lfo.start(t0); lfo.stop(t0 + dur + 0.1);
    }

    /** 人群裡的口哨「喔～」 */
    function whoo(level = 0.06) {
      if (!ctx || !amb) return;
      const t0 = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = 'triangle';
      const f = rand(650, 900);
      o.frequency.setValueAtTime(f, t0);
      o.frequency.linearRampToValueAtTime(f * 1.6, t0 + 0.25);
      o.frequency.linearRampToValueAtTime(f * 1.25, t0 + 0.8);
      const vib = ctx.createOscillator(); vib.frequency.value = 6;
      const vg = ctx.createGain(); vg.gain.value = 18;
      vib.connect(vg); vg.connect(o.frequency);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(level, t0 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9);
      const pn = panner(rand(-0.8, 0.8));
      o.connect(lp); lp.connect(g); g.connect(pn); pn.connect(ambBus);
      o.start(t0); o.stop(t0 + 1); vib.start(t0); vib.stop(t0 + 1);
    }

    function startAmbience() {
      if (amb || !ensure()) return;
      const t0 = ctx.currentTime;
      const src = noise(pinkBuf, true);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.6;
      const bp2 = ctx.createBiquadFilter(); bp2.type = 'peaking'; bp2.frequency.value = 2100; bp2.gain.value = 4;
      const murmur = ctx.createGain(); murmur.gain.value = 0.5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
      const lfoG = ctx.createGain(); lfoG.gain.value = 0.16;
      lfo.connect(lfoG); lfoG.connect(murmur.gain);
      src.connect(bp); bp.connect(bp2); bp2.connect(murmur); murmur.connect(ambBus);
      src.start(t0); lfo.start(t0);
      const timer = setInterval(() => {
        if (document.hidden) return;
        if (Math.random() < 0.65) swell(rand(0.2, 0.45), rand(1.6, 3.4), rand(700, 1500));
        if (Math.random() < 0.22) whoo();
      }, 1700);
      amb = { src, lfo, timer };
    }
    function stopAmbience() {
      if (!amb) return;
      const a = amb; amb = null;
      clearInterval(a.timer);
      const t = ctx.currentTime + 0.6;
      try { a.src.stop(t); a.lfo.stop(t); } catch (e) { /* 已停止 */ }
    }

    /** 跨年瞬間的大歡呼 */
    function cheer() {
      if (!state.ambOn || !amb) return;
      for (let i = 0; i < 9; i++) setTimeout(() => swell(rand(0.6, 0.95), rand(3, 5.5), rand(650, 1600)), i * 260);
      for (let i = 0; i < 8; i++) setTimeout(() => whoo(0.09), 300 + i * 450);
    }

    return {
      state,
      setSfx(on) {
        state.sfxOn = on;
        if (on) ensure();
        applyVolumes();
      },
      setAmb(on) {
        state.ambOn = on;
        if (on) { ensure(); startAmbience(); applyVolumes(); }
        else { applyVolumes(); setTimeout(() => { if (!state.ambOn) stopAmbience(); }, 700); }
      },
      setVol(kind, v) {
        state[kind] = clamp(v, 0, 1);
        applyVolumes();
      },
      /** 直播開著聲音時，把網頁自己的音效調小，兩邊聲音才不會打架 */
      duck(on) {
        if (!ctx || ducked === on) { ducked = on; return; }
        ducked = on;
        master.gain.setTargetAtTime(on ? 0.22 : 0.9, ctx.currentTime, 0.3);
      },
      launch, boom, tick, cheer
    };
  })();

  /* ---------------------------------------------------------
     5.5 夜景照片、水面倒影、紐約水晶球
     座標都用「照片裡的比例」（0～1），再換算成畫面位置，所以照片被裁切時也對得準
       fx / fxNarrow：主角的水平位置（一般畫面／直式全螢幕），裁切時優先保留
       fy：上下裁切時的對齊（0 靠上、1 靠下）
       water：[水面線, 倒影最遠畫到哪]；沒有水的現場不寫
       ground：沒有水的現場，煙火從哪個高度升起
     --------------------------------------------------------- */
  const SCENES = {
    taipei: { img: 'taipei', fx: 0.6, fy: 0.35, ground: 0.72, glow: '214,180,114' },
    kaohsiung: { img: 'eda', fx: 0.62, fxNarrow: 0.655, fy: 0.6, ground: 0.72, glow: '226,178,104' },
    tamsui: { img: 'tamsui', fx: 0.6, fxNarrow: 0.632, fy: 0.75, water: [0.68, 0.85], glow: '214,174,108' },
    newyork: { img: 'nyc', fx: 0.6, fxNarrow: 0.614, fy: 0.55, ground: 0.72, glow: '196,120,96' },
    kawaguchiko: { img: 'fuji', fx: 0.6, fxNarrow: 0.63, fy: 0.75, water: [0.64, 0.885], glow: '140,168,216' },
    dubai: { img: 'dubai', fx: 0.58, fxNarrow: 0.64, fy: 0.08, water: [0.75, 0.875], glow: '226,186,112' },
    london: { img: 'london', fx: 0.47, fxNarrow: 0.735, fy: 0.45, water: [0.64, 0.875], glow: '214,174,108' },
    sydney: { img: 'sydney', fx: 0.5, fxNarrow: 0.7, fy: 0.75, water: [0.66, 0.87], glow: '162,196,228' }
  };
  const sceneUrl = (id) => `assets/scenes/${SCENES[id].img}.jpg`;

  /* ---- 5.4 擬真水面（WebGL）----
     每一點水面都當成一面會晃動的小鏡子：先算出那裡的波浪斜度，再看它會映到夜空的哪裡。
     遠方波紋細碎、近處波浪拉長；光點因此自然變成一節一節、會流動的光。
     沒有顯示卡、或中途失敗時回傳 null，改用 Scene 裡原本的 2D 畫法。 */
  function makeGlWater(after) {
    const c = document.createElement('canvas');
    let gl = null;
    try { gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true }); } catch (e) { /* 改用 2D */ }
    if (!gl) return null;
    // 沒有真的顯示卡、用處理器硬算的電腦：直接用輕量版
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String((info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) || '');
    if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return null;
    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `
precision highp float;
uniform sampler2D uSky,uLow,uPhoto;
uniform vec2 uR;      // 水面寬、高
uniform float uT,uSq,uTop,uHasPhoto;
uniform vec4 uPh;     // 照片左、上（從水面線算）、寬、高
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 slope(vec2 p,float t){
  p+=(vec2(noise(p*3.1+t*.13),noise(p*2.7-t*.11+9.))-.5)*.15+(vec2(noise(p*17.+t*.4),noise(p*15.-t*.35+4.))-.5)*.035;   // 打亂規律，才不會像條紋布
  vec2 s=vec2(0.);float k=26.,a=1.;
  for(int i=0;i<6;i++){
    float fi=float(i),an=1.57+sin(fi*2.4+.6)*.72;
    vec2 d=vec2(cos(an),sin(an));
    s+=d*cos(dot(p,d)*k+t*sqrt(k)*.36+fi*1.9)*a;
    k*=1.62;a*=.84;
  }
  return s*.36;
}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
  float d=px.y/uR.y;
  float z=1./(d+.32);                                       // 透視：越遠越擠
  vec2 w=vec2((px.x-uR.x*.5)/uR.y*z*.42,z*1.25);
  vec2 s=slope(w,uT);
  float up=px.y/uSq;
  float gust=noise(vec2(w.x*2.2+uT*.05,w.y*1.6-uT*.09));     // 一陣一陣的風：有的地方平、有的地方皺
  float rough=mix(.55,1.25,gust);
  float swayX=s.x*rough*uR.y*(.02+.07*d);
  float swayY=s.y*rough*uTop*.12;
  float j=(hash(px)-.5)*.35;
  vec3 sharp=vec3(0.);float ws=0.;
  for(int i=0;i<11;i++){
    float o=(float(i)-5.+j)/5.5;
    float wt=exp(-2.4*o*o);
    vec2 q=vec2(px.x+swayX*(1.+.5*o),up+swayY+o*uTop*(.07+.07*rough));
    float inside=step(0.,q.y)*step(q.y,uTop);
    sharp+=texture2D(uSky,vec2(q.x/uR.x,1.-q.y/uTop)).rgb*wt*inside;ws+=wt;
  }
  sharp/=ws;
  vec3 low=vec3(0.);
  for(int i=0;i<5;i++){
    float o=(float(i)-2.)*.17;
    low+=texture2D(uLow,vec2((px.x+swayX*1.6)/uR.x,clamp(1.-(up/uTop+o),0.,1.))).rgb;
  }
  low/=5.;
  float crest=smoothstep(-.25,.95,s.y+s.x*.35);              // 朝著煙火的那一面波浪才會亮
  float fine=smoothstep(.62,.95,noise(vec2(w.x*55.,w.y*70.-uT*1.7))); // 細碎的反光點
  float tex=1.;
  if(uHasPhoto>.5){                                         // 順著照片裡原本的水紋明暗
    vec2 u=(px-uPh.xy)/uPh.zw;
    float a=lum(texture2D(uPhoto,u).rgb),b=0.;
    b+=lum(texture2D(uPhoto,u+vec2(.012,.004)).rgb)+lum(texture2D(uPhoto,u-vec2(.012,.004)).rgb);
    b+=lum(texture2D(uPhoto,u+vec2(-.007,.011)).rgb)+lum(texture2D(uPhoto,u+vec2(.007,-.011)).rgb);
    tex=clamp((a+.05)/(b*.25+.05),.55,1.7);
  }
  vec3 col=sharp*(.4+1.9*crest)*7.5+low*(.22+1.5*crest+2.2*fine*crest)*9.;
  col*=mix(1.,tex,.75)*mix(1.12,.62,d);                      // 越靠近自己，看得越進水裡，倒影越淡
  float m=max(col.r,max(col.g,col.b));col*=(1.-exp(-m*1.15))/max(m,.0001);      // 壓亮度但保住顏色，不會洗成白色
  col+=(hash(px*1.7)-.5)/255.;
  gl_FragColor=vec4(max(col,0.),max(col.r,max(col.g,col.b)));
}`;
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return null;
    const pr = gl.createProgram();
    gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ['uSky', 'uLow', 'uPhoto', 'uR', 'uT', 'uSq', 'uTop', 'uHasPhoto', 'uPh'].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
    const tex = [0, 1, 2].map((i) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    });
    gl.uniform1i(U.uSky, 0); gl.uniform1i(U.uLow, 1); gl.uniform1i(U.uPhoto, 2);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const cv = () => { const o = document.createElement('canvas'); return { c: o, x: o.getContext('2d') }; };
    const sky = cv(), low = cv();
    let w = 1, h = 1, top = 1, dead = false;
    c.className = 'scene-water'; c.id = 'sceneWaterGl'; c.hidden = true;
    after.after(c);
    c.addEventListener('webglcontextlost', () => { dead = true; c.remove(); });
    let slow = 0;
    const put = (i, src) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
    const api = {
      c,
      get dead() { return dead; },
      /** 畫質已經降到底還是跑不動，連續約 2 秒就放棄，改用輕量的 2D 倒影 */
      strain(bad) { slow = bad ? slow + 1 : 0; if (slow > 45) { dead = true; c.remove(); } },
      layout(g, img) {
        w = g.w; h = g.wh; top = h / g.squash;
        c.width = w; c.height = h; c.style.top = g.wl + 'px'; c.style.height = h + 'px';
        gl.viewport(0, 0, w, h);
        const k = Math.min(0.5, 900 / w);
        sky.c.width = Math.max(2, Math.round(w * k)); sky.c.height = Math.max(2, Math.round(top * k));
        low.c.width = Math.max(2, Math.round(w / 22)); low.c.height = 10;
        gl.uniform2f(U.uR, w, h); gl.uniform1f(U.uSq, g.squash); gl.uniform1f(U.uTop, top);
        gl.uniform4f(U.uPh, g.ox, g.oy - g.wl, g.dw, g.dh);
        let ok = 0;
        try { if (img && img.naturalWidth) { put(2, img); ok = 1; } } catch (e) { /* 直接開檔案時讀不到照片像素，略過 */ }
        gl.uniform1f(U.uHasPhoto, ok);
      },
      /** src：煙火畫布；(x, y) 是夜空範圍左上角在煙火畫布上的位置（畫布像素） */
      draw(src, x, y, dpr, t) {
        sky.x.clearRect(0, 0, sky.c.width, sky.c.height);
        sky.x.drawImage(src, x, y, w * dpr, top * dpr, 0, 0, sky.c.width, sky.c.height);
        low.x.clearRect(0, 0, low.c.width, low.c.height);
        low.x.imageSmoothingQuality = 'high';
        low.x.drawImage(sky.c, 0, 0, low.c.width, low.c.height);
        put(0, sky.c); put(1, low.c);
        gl.uniform1f(U.uT, t % 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      clear() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    };
    return api;
  }

  const Scene = (() => {
    const IMG_W = 1344, IMG_H = 756;
    const BALL = { x: 826.4, y: 288.4, drop: 66, box: 40 }; // 球在照片裡的位置（像素）；drop＝旗杆頂到落點
    const el = $('#scene');
    const slots = [$('#sceneA'), $('#sceneB')];
    const water = $('#sceneWater');
    const wctx = water.getContext('2d');
    let glw = makeGlWater(water);
    const useGl = () => { if (glw && glw.dead) { glw = null; layout(); } return !!glw; };
    const ballEl = $('#sceneBall');
    const flashEl = $('#sceneFlash');
    let slot = 0, token = 0, cur = null, ballProg = 0, lastFlash = 0;
    let g = { w: 1, h: 1, dw: 1, dh: 1, ox: 0, oy: 0, k: 1, wl: null, wh: 0, squash: 1 };
    const done = new Set();
    const strokes = new Map();
    let clock = 0, skip = false, calm = 99, beat = false, sdt = 0;
    // 倒影分三步：tiny（很扁的小圖，放大後自然變成直向光柱）→ mid（放大）→ water（左右扭動＋碎成波光）
    const mk = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') }; };
    const tiny = mk(), mid = mk(), glintA = mk(), glintB = mk();
    // 煙霧：小圖放大，柔柔的，被爆炸的光染色
    const smoke = $('#sceneSmoke');
    const sctx = smoke.getContext('2d');
    const puffs = [];

    function fit(id, w, h) {
      const s = SCENES[id];
      const k = Math.max(w / IMG_W, h / IMG_H);
      const dw = IMG_W * k, dh = IMG_H * k;
      const f = w / h < 0.9 && s.fxNarrow ? s.fxNarrow : s.fx;
      return { k, dw, dh, ox: clamp(w / 2 - f * dw, w - dw, 0), oy: (h - dh) * s.fy };
    }
    const place = (img, id) => { const p = fit(id, el.clientWidth, el.clientHeight); img.style.objectPosition = `${p.ox}px ${p.oy}px`; };

    function layout() {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h || !cur) return;
      place(slots[slot], cur);
      const s = SCENES[cur];
      g = Object.assign({ w, h, wl: null, wh: 0, squash: 1 }, fit(cur, w, h));
      if (s.water) {
        g.wl = Math.round(g.oy + s.water[0] * g.dh);
        g.wh = Math.max(1, Math.round((s.water[1] - s.water[0]) * g.dh));
        // 把「水面到夜空頂端」的高度，壓縮進看得到的水面裡，高處的煙火才也有倒影
        g.squash = g.wh / Math.max(g.wl * 0.6, g.wl - h * 0.05);
        water.style.top = g.wl + 'px';
        if (glw && !glw.dead) glw.layout(g, slots[slot]);
        else {
          water.width = w; water.height = g.wh;
          water.style.height = g.wh + 'px';
          buildWater();
        }
      }
      water.hidden = !s.water || !!glw;
      if (glw) glw.c.hidden = !s.water;
      smoke.width = Math.max(1, Math.round(w / 5)); smoke.height = Math.max(1, Math.round(h / 5));
      paintBall(false);
    }

    function paintBall(smooth) {
      const on = cur === 'newyork';
      ballEl.hidden = !on;
      if (!on) return;
      const size = BALL.box * g.k;
      const x = g.ox + BALL.x * g.k - size / 2;
      const y = g.oy + (BALL.y - BALL.drop * (1 - ballProg)) * g.k - size / 2;
      ballEl.style.transition = smooth ? '' : 'none';
      ballEl.style.width = ballEl.style.height = size + 'px';
      ballEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }

    function fetchImg(id) {
      return new Promise((ok, no) => {
        const im = new Image();
        im.onload = () => { done.add(id); ok(); };
        im.onerror = no;
        im.src = sceneUrl(id);
      });
    }
    /** 換現場：照片下載好才淡入，下載期間保留上一張，不會閃黑 */
    async function show(id) {
      const my = ++token;
      try {
        await fetchImg(id);
        if (my !== token) return;
        const next = cur ? 1 - slot : slot;
        const img = slots[next];
        img.src = sceneUrl(id);
        if (img.decode) await img.decode().catch(() => {});
        if (my !== token) return;
        cur = id; slot = next;
        slots[next].classList.add('is-active');
        slots[1 - next].classList.remove('is-active');
        els.hero.classList.remove('scene-fallback');
        clearWater();
        layout();
        idlePreload(id);
      } catch (e) {
        if (my !== token) return;
        // 照片載不到（斷線等）：改用內建的手繪剪影，畫面不會空掉
        cur = null;
        els.skyline.innerHTML = skylineSVG(cityById(id));
        els.hero.classList.add('scene-fallback');
      }
    }
    /** 其他照片等閒下來再抓：電腦全部先抓，手機只抓左右鄰居；省流量或慢網路就不抓 */
    let queued = false;
    function idlePreload(id) {
      const c = navigator.connection;
      if (c && (c.saveData || /2g|3g/.test(c.effectiveType || ''))) return;
      const i = CITIES.findIndex((x) => x.id === id);
      const n = CITIES.length;
      const list = SMALL ? [CITIES[(i + 1) % n].id, CITIES[(i - 1 + n) % n].id] : CITIES.map((x) => x.id);
      if (queued) return;
      queued = true;
      setTimeout(async () => {
        for (const x of list) if (!done.has(x)) await fetchImg(x).catch(() => {});
        queued = false;
      }, 1800);
    }

    const rect = () => el.getBoundingClientRect();
    const visible = () => { const b = rect(); return b.bottom > 120 && b.top < window.innerHeight; };
    /** 夜空裡的一點：fx、fy 是夜空範圍內的比例，回傳視窗座標 */
    function at(fx, fy) {
      const b = rect();
      if (!visible()) return { x: fx * window.innerWidth, y: (0.1 + fy * 0.34) * window.innerHeight };
      const top = b.height < 460 ? 0.24 : 0.13; // 手機的夜景區比較矮，避開上方標題
      return { x: b.left + (0.08 + fx * 0.84) * b.width, y: b.top + (top + fy * (0.46 - top)) * b.height };
    }
    /** 火箭從哪裡升起：在夜景裡就從水面或地面線升起，才不會劃過下面的文字 */
    function baseFor(x, y) {
      const b = rect();
      if (!cur || els.hero.classList.contains('live-mode') || x < b.left || x > b.right) return null;
      const s = SCENES[cur];
      const base = b.top + (g.wl != null ? g.wl : g.oy + s.ground * g.dh);
      return y > b.top - 40 && y < base - 50 ? base : null;
    }
    /** 標準大小的煙火半徑（像素）：跟著夜景區大小走，手機上不會蓋到倒數 */
    function radius(y) {
      const b = rect();
      const inside = visible() && y < b.bottom;
      const w = inside ? b.width : window.innerWidth, h = inside ? b.height : window.innerHeight;
      return clamp(Math.min(w * 0.27, h * 0.19), 50, 185);
    }

    function addSmoke(x, y, R, color) {
      if (REDUCED || !visible() || puffs.length > (SMALL ? 14 : 34)) return;
      const b = rect();
      for (let i = 0; i < 3; i++) {
        puffs.push({ x: (x - b.left + rand(-0.4, 0.4) * R) / 5, y: (y - b.top + rand(-0.35, 0.35) * R) / 5, r: R * rand(0.35, 0.6) / 5, life: 1, color, a: rand(0.05, 0.1) });
      }
    }
    function drawSmoke(dt) {
      if (!puffs.length) return;
      sdt += dt;
      if (sdt < 45) return;
      dt = sdt; sdt = 0;
      sctx.clearRect(0, 0, smoke.width, smoke.height);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i];
        q.life -= dt / 4600; q.x += dt * 0.0011; q.y -= dt * 0.0003; q.r += dt * 0.0016;
        if (q.life <= 0) { puffs.splice(i, 1); continue; }
        const lit = Math.max(0, (q.life - 0.72) / 0.28); // 剛爆開時被煙火照亮，之後變成灰煙
        [[q.color, q.a * 1.7 * lit], ['#8d93a6', q.a * q.life]].forEach(([c, a]) => {
          if (a < 0.004) return;
          const gr = sctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
          gr.addColorStop(0, c); gr.addColorStop(1, 'transparent');
          sctx.globalAlpha = a; sctx.fillStyle = gr;
          sctx.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
        });
      }
      sctx.globalAlpha = 1;
      if (!puffs.length) sctx.clearRect(0, 0, smoke.width, smoke.height);
    }

    function flash(x, y, size, color) {
      if (REDUCED || size < 0.6 || !visible() || els.hero.classList.contains('live-mode') || !flashEl.animate) return;
      const t = performance.now();
      if (t - lastFlash < 420) return; // 限制閃光次數，避免連閃不舒服
      lastFlash = t;
      const b = rect();
      flashEl.style.setProperty('--x', `${(x - b.left).toFixed(0)}px`);
      flashEl.style.setProperty('--y', `${(y - b.top).toFixed(0)}px`);
      flashEl.style.setProperty('--c', color);
      flashEl.animate([{ opacity: Math.min(0.5, 0.34 * size) }, { opacity: 0 }], { duration: 620, easing: 'ease-out' });
    }

    /* ---- 倒影 ----
       真實的水面有波紋，像無數面小鏡子：一個光點會被拉成直向光柱，再碎成一段段橫向波光。
       所以這裡不是把煙火複製再翻過來，而是只留下「哪裡亮、什麼顏色」，拉長、扭動、打碎。 */
    const TX = 4; // tiny 的橫向縮小倍率
    function buildWater() {
      const w = g.w, h = g.wh;
      tiny.c.width = Math.ceil(w / TX); tiny.c.height = clamp(Math.round(h / 11), 7, 18);
      mid.c.width = Math.ceil(w / 2); mid.c.height = h;
      [glintA, glintB].forEach((t, k) => {
        t.c.width = w; t.c.height = h;
        const x = t.x;
        x.fillStyle = `rgba(255,255,255,${k ? 0.62 : 0.34})`;
        x.fillRect(0, 0, w, h);
        x.fillStyle = '#fff';
        const n = Math.min(5200, (w * h) / (k ? 130 : 60));
        for (let i = 0; i < n; i++) {
          const d = Math.pow(Math.random(), 0.8); // 0 遠方、1 靠近岸邊：越近波紋越大
          const len = rand(3, 9) + d * rand(6, 30);
          const th = 0.7 + d * rand(0.6, 2.2);
          x.globalAlpha = rand(0.25, 0.95);
          x.beginPath();
          x.ellipse(Math.random() * w, d * h, len / 2, th / 2, 0, 0, Math.PI * 2);
          x.fill();
        }
        x.globalAlpha = 1;
      });
    }
    let ref = null;
    function reflectBegin(ts, k) {
      ref = null;
      if (g.wl == null || !cur || els.hero.classList.contains('live-mode')) return;
      const b = rect();
      if (b.top + g.wl > window.innerHeight || b.top + g.wl + g.wh < 0) return;
      ref = b; clock = ts * 0.001;
      if (useGl()) return;
      const x = tiny.x;
      x.globalCompositeOperation = 'destination-out';
      x.globalAlpha = 1;
      x.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.76, k)})`; // 殘影讓水光慢半拍，比較柔
      x.fillRect(0, 0, tiny.c.width, tiny.c.height);
      x.globalCompositeOperation = 'source-over'; // 不用疊加發光，許多光點重疊時才不會洗成白色
    }
    function reflect(x, y, color, alpha, size) {
      if (!ref || glw) return;
      if (SMALL && (skip = !skip)) return;
      const up = g.wl - (y - ref.top);
      if (up <= 0) return;
      const ty = (up * g.squash / g.wh) * tiny.c.height;
      if (ty > tiny.c.height + 1) return;
      const lv = Math.ceil(alpha * Math.min(1.4, size * 0.6) * 4);
      if (lv < 1) return;
      const key = color + '|' + lv;
      let seg = strokes.get(key);
      if (!seg) { seg = []; strokes.set(key, seg); }
      seg.push((x - ref.left) / TX, ty);
    }
    function reflectGlow(x, y, r, life, color) {
      if (!ref || glw) return;
      const up = g.wl - (y - ref.top);
      if (up <= 0) return;
      const cx = (x - ref.left) / TX, R = (r * 1.5) / TX;
      const gr = tiny.x.createLinearGradient(cx - R, 0, cx + R, 0);
      gr.addColorStop(0, 'transparent'); gr.addColorStop(0.5, color || '#ffe9c2'); gr.addColorStop(1, 'transparent');
      tiny.x.globalAlpha = Math.max(0, life) * 0.34;
      tiny.x.fillStyle = gr;
      tiny.x.fillRect(cx - R, 0, R * 2, tiny.c.height);
      calm = 0;
    }
    function reflectEnd(src, dpr, q, ms) {
      if (!ref) { strokes.clear(); return; }
      if (glw) {
        strokes.clear();
        glw.strain(q <= 0.31 && ms > 30);
        if (glw.dead) return;
        if ((SMALL || q < 0.5) && (beat = !beat)) return; // 手機或跑不動時，水面隔一格畫一次
        glw.draw(src, ref.left * dpr, (ref.top + g.wl - g.wh / g.squash) * dpr, dpr, clock);
        return;
      }
      if (strokes.size) calm = 0; else calm++;
      const x = tiny.x, tall = tiny.c.height * 0.42;
      strokes.forEach((seg, key) => {
        const cutAt = key.lastIndexOf('|');
        x.globalAlpha = Math.min(1, +key.slice(cutAt + 1) * 0.15);
        x.fillStyle = key.slice(0, cutAt);
        x.beginPath();
        for (let j = 0; j < seg.length; j += 2) x.rect(seg[j] - 0.8, seg[j + 1] - tall * 0.42, 1.6, tall); // 直向光柱
        x.fill();
      });
      strokes.clear();
      if (calm > 40) return;
      if ((beat = !beat)) paintWater(); // 水光隔一格畫一次就很順，省一半力氣
    }
    function paintWater() {
      const w = g.w, h = g.wh, m = mid.x;
      m.clearRect(0, 0, mid.c.width, h);
      m.drawImage(tiny.c, 0, 0, tiny.c.width, tiny.c.height, 0, 0, mid.c.width, h);
      wctx.globalCompositeOperation = 'source-over';
      wctx.globalAlpha = 1;
      wctx.clearRect(0, 0, w, h);
      for (let y = 0; y < h;) { // 一條一條左右錯開：遠方細碎、近處大幅搖晃
        const d = y / h;
        const sh = Math.min(h - y, 2 + Math.floor(d * 5));
        const dx = Math.sin(y * 0.71 + clock * 2.3) * (0.6 + d * 2.6) + Math.sin(y * 0.233 - clock * 1.7) * (0.5 + d * 3.2) + Math.sin(y * 0.061 + clock * 0.9) * d * 4;
        wctx.drawImage(mid.c, 0, y, mid.c.width, sh, dx, y, w, sh);
        y += sh;
      }
      wctx.globalCompositeOperation = 'lighter'; // 再疊一層沒有扭動的底光，光柱才連得起來
      wctx.globalAlpha = 0.45;
      wctx.drawImage(mid.c, 0, 0, mid.c.width, h, 0, 0, w, h);
      wctx.globalAlpha = 1;
      wctx.globalCompositeOperation = 'destination-in'; // 只留下有波光的地方
      [[glintA, clock * 9], [glintB, -clock * 14]].forEach(([t, v]) => {
        const o = Math.round(((v % w) + w) % w); // 取整數，接縫才不會出現細線
        // 兩張接在一起捲動；destination-in 一次要蓋滿，所以先裁切左右兩半
        wctx.save(); wctx.beginPath(); wctx.rect(0, 0, o, h); wctx.clip(); wctx.drawImage(t.c, o - w, 0); wctx.restore();
        wctx.save(); wctx.beginPath(); wctx.rect(o, 0, w - o, h); wctx.clip(); wctx.drawImage(t.c, o, 0); wctx.restore();
      });
    }
    function clearWater() {
      if (glw && !glw.dead) { glw.clear(); return; }
      tiny.x.clearRect(0, 0, tiny.c.width, tiny.c.height);
      wctx.globalCompositeOperation = 'source-over';
      wctx.clearRect(0, 0, water.width, water.height);
      calm = 99;
    }

    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(el);
    else window.addEventListener('resize', layout);

    return {
      show, at, baseFor, radius, flash, addSmoke, drawSmoke, visible, get smoking() { return puffs.length > 0; }, reflectBegin, reflect, reflectGlow, reflectEnd, clearWater,
      setBall(p) { if (Math.abs(p - ballProg) < 0.0005) return; const near = Math.abs(p - ballProg) < 0.05; ballProg = p; paintBall(near); },
      get info() { return Object.assign({ cur, ballProg, gl: !!glw }, g); }
    };
  })();

  /* ---------------------------------------------------------
     6. 煙火（全螢幕 Canvas 粒子系統）
     --------------------------------------------------------- */
  const Fx = (() => {
    const cvs = $('#fx');
    const ctx = cvs.getContext('2d');
    let W = 0, H = 0, DPR = 1;
    const rockets = [];
    const parts = [];
    const MAX = REDUCED ? 600 : (SMALL ? 1100 : 2900);
    let palette = CITIES[0].fw;
    let raf = 0, last = 0, idleFrames = 0;
    const batches = new Map();
    const trails = new Map();
    // 自動調整畫質：跑不動就減少光點、火花和尾巴長度，順了再慢慢加回來
    let Q = SMALL ? 0.7 : 1, avg = 16, qAt = 0;
    function tune(dt, ts) {
      avg += (Math.min(dt, 60) - avg) * 0.08;
      if (ts - qAt < 400) return;
      qAt = ts;
      if (avg > 21) Q = Math.max(0.3, Q * (avg > 30 ? 0.72 : 0.87));
      else if (avg < 17.6) Q = Math.min(1, Q * 1.03);
    }
    const flashes = [];

    function resize() {
      DPR = Math.min(SMALL ? 1.5 : 2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.lineCap = 'round'; // 改變畫布大小會重設繪圖狀態，要重新設定
    }
    resize();
    window.addEventListener('resize', resize);

    const panOf = (x) => ((x / Math.max(1, W)) * 2 - 1) * 0.75;
    // 出現比例：以真實煙火大會常見的圓菊、牡丹、金柳為主
    const TYPES = ['chrys', 'chrys', 'chrys', 'peony', 'peony', 'willow', 'willow', 'brocade', 'saturn', 'palm', 'crossette'];
    const GOLD = '#ffc56b', SILVER = '#e6edff', EMBER = '#d8743a', SPARK = '#ffb45c';
    const shellColor = () => (Math.random() < 0.28 ? GOLD : pick(palette));

    /** 分頁在背景時畫面會停住，但計時器還在跑；這時先不放，免得一回來幾千顆同時炸開 */
    const asleep = () => document.hidden || (raf && performance.now() - last > 900);

    function launch(tx, ty, opts = {}) {
      if (asleep()) return;
      const sx = opts.sx != null ? opts.sx : clamp(tx + rand(-0.05, 0.05) * W, 20, W - 20);
      const base = opts.sy != null ? opts.sy : Scene.baseFor(tx, ty);
      const sy = base != null ? base : H + 6;
      const dist = Math.max(80, sy - ty);
      const dur = opts.dur || (0.85 + (dist / H) * 0.9) * rand(0.92, 1.1);
      rockets.push({
        sx, sy, tx, ty, x: sx, y: sy, px: sx, py: sy, t: 0, dur,
        color: opts.color || shellColor(),
        type: opts.type || pick(TYPES),
        size: opts.size || rand(0.8, 1.25),
        quiet: opts.quiet || 1,
        tail: opts.tail != null ? opts.tail : Math.random() < 0.6 // 有些拖著金尾巴，有些幾乎看不見，像真的一樣
      });
      Sound.launch(panOf(sx), dur, opts.quiet || 1);
      start();
    }

    function P(x, y, vx, vy, o) {
      return Object.assign({ x, y, px: x, py: y, vx, vy, life: 1, decay: 0.014, g: 0.02, fr: 0.95, size: 1.7, color: '#fff', c2: null, flicker: 0, emit: 0, hot: true, split: false, tr: 0, th: null, tc: 0 }, o);
    }
    /** 把球面上平均分布的光點投影到畫面：外圈自然比較密，看起來才是一顆「球」 */
    function sphere(n, fn) {
      const off = Math.random() * 6.28;
      for (let i = 0; i < n; i++) {
        const u = 1 - (2 * (i + 0.5)) / n;
        const a = i * 2.39996 + off + rand(-0.09, 0.09);
        const q = Math.sqrt(1 - u * u);
        const j = rand(0.93, 1.05);
        fn(Math.cos(a) * q * j, u * j, i);
      }
    }

    /**
     * 每一種都用「半徑」設計：一開始衝很快、被空氣煞住、停一下、再慢慢往下掉
     * fr：空氣阻力（越小煞越快）　g：下墜　decay：燃燒速度（越小燒越久）　emit：沿路掉火花的機率
     */
    function burst(x, y, type, color, size = 1, quiet = 1) {
      if (document.hidden) return;
      const R = Scene.radius(y) * size;
      const busy = parts.length > MAX * 0.75 ? 0.35 : parts.length > MAX * 0.5 ? 0.65 : 1;
      const N = (n) => Math.round(n * (SMALL ? 0.8 : 1) * (0.45 + 0.55 * Q) * busy * clamp(size, 0.7, 1.35));
      const c2 = pick(palette.filter((c) => c !== color)) || GOLD;
      const star = (dx, dy, rr, o) => {
        const fr = o.fr || 0.95;
        const v = R * rr * (1 - fr) / fr;
        parts.push(P(x, y, dx * v, dy * v, o));
      };
      Scene.flash(x, y, size * quiet, color);
      Scene.addSmoke(x, y, R, color);
      switch (type) {
        case 'willow': { // 金柳：慢慢張開、垂成一片金簾，停很久
          sphere(N(88), (dx, dy) => star(dx, dy, 0.92, { color: GOLD, c2: EMBER, fr: 0.957, g: rand(0.017, 0.023), decay: rand(0.0036, 0.0052), size: 1.35, emit: 0.22, flicker: 0.25, tr: 30 }));
          break;
        }
        case 'brocade': { // 錦冠：金色主體，尾巴一直閃
          sphere(N(104), (dx, dy) => star(dx, dy, 1.02, { color: GOLD, c2: '#fff0c8', fr: 0.953, g: rand(0.013, 0.018), decay: rand(0.0056, 0.0078), size: 1.4, emit: 0.16, flicker: 0.6, tr: 17 }));
          break;
        }
        case 'palm': { // 椰子樹：少少幾支粗枝，每支都拖著濃濃的火花
          const m = SMALL ? 9 : 13;
          const off = Math.random() * 6.28;
          for (let i = 0; i < m; i++) {
            const a = off + (i / m) * 6.28 + rand(-0.16, 0.16);
            star(Math.cos(a), Math.sin(a) * 0.86 - 0.16, rand(0.78, 1.04), { color: '#ffe0a0', c2: EMBER, fr: 0.958, g: 0.024, decay: rand(0.0068, 0.0088), size: 2.3, emit: 1.5, tr: 20 });
          }
          break;
        }
        case 'crossette': { // 十字：幾顆大星飛出去，再各自分裂成四顆
          const m = SMALL ? 9 : 14;
          sphere(m, (dx, dy) => star(dx, dy, 0.8, { color, c2: color, fr: 0.955, decay: 0.013, size: 2, emit: 0.35, split: true, splitAt: rand(0.44, 0.52), sc: c2 }));
          break;
        }
        case 'saturn':
        case 'ring': { // 土星：一顆球加一圈斜斜的光環
          if (type === 'saturn') sphere(N(64), (dx, dy) => star(dx, dy, 0.62, { color, fr: 0.945, decay: rand(0.011, 0.015), size: 1.6 }));
          const n = N(46), tilt = rand(0.22, 0.5), rot = rand(-0.6, 0.6), cr = Math.cos(rot), sr = Math.sin(rot);
          for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.28, ex = Math.cos(a), ey = Math.sin(a) * tilt;
            star(ex * cr - ey * sr, ex * sr + ey * cr, 1.12, { color: type === 'ring' ? color : c2, fr: 0.95, decay: rand(0.011, 0.014), size: 1.7 });
          }
          break;
        }
        case 'peony': { // 牡丹：乾淨的彩色圓球，不拖尾；一半會中途變色
          const change = Math.random() < 0.5 ? c2 : null;
          sphere(N(120), (dx, dy) => star(dx, dy, 1, { color, c2: change, fr: 0.944, g: 0.016, decay: rand(0.0105, 0.0142), size: 1.9 }));
          sphere(N(26), (dx, dy) => star(dx, dy, 0.4, { color: color === GOLD ? SILVER : GOLD, fr: 0.944, g: 0.014, decay: rand(0.012, 0.016), size: 1.6 }));
          break;
        }
        default: { // chrys 菊花：滿滿的細絲，尾巴帶火花，最後閃爍消失
          const tip = Math.random() < 0.55 ? c2 : null;
          sphere(N(116), (dx, dy) => star(dx, dy, 1.04, { color, c2: tip, fr: 0.95, g: 0.017, decay: rand(0.0082, 0.0112), size: 1.6, emit: 0.1, flicker: 0.35, tr: 9 }));
          if (size > 0.95) sphere(N(34), (dx, dy) => star(dx, dy, 0.48, { color: SILVER, fr: 0.945, decay: rand(0.011, 0.015), size: 1.4 }));
        }
      }
      parts.push(P(x, y, 0, 0, { color, decay: 0.075, g: 0, fr: 1, size: 0, flash: R * 0.5 }));
      Sound.boom(size, panOf(x), quiet);
    }

    /** 地面噴出的扇形彗星，用在煙火秀的高潮 */
    function mine(x, base, n = 7) {
      if (asleep()) return;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.05 + rand(-0.04, 0.04);
        const v = Scene.radius(base - 60) * rand(0.074, 0.092);
        parts.push(P(x, base, Math.cos(a) * v, Math.sin(a) * v, { color: '#ffe0a0', c2: EMBER, fr: 0.966, g: 0.03, decay: rand(0.012, 0.015), size: 2, emit: 1.1, tr: 14 }));
      }
      start();
    }

    /** 粒子拼出文字（例如 2027） */
    function textBurst(text, cx, cy) {
      if (asleep()) return;
      const off = document.createElement('canvas');
      const fs = Math.round(clamp(W * 0.26, 90, 300));
      off.width = Math.round(fs * text.length * 0.7 + 40);
      off.height = Math.round(fs * 1.2);
      const o = off.getContext('2d');
      o.fillStyle = '#fff';
      o.font = `900 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      o.textAlign = 'center'; o.textBaseline = 'middle';
      o.fillText(text, off.width / 2, off.height / 2);
      let data;
      try { data = o.getImageData(0, 0, off.width, off.height).data; } catch (e) { return; }
      const step = Math.max(4, Math.round(fs / (SMALL ? 19 : 34)));
      const pts = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const jx = Math.round(x + rand(-0.3, 0.3) * step), jy = Math.round(y + rand(-0.3, 0.3) * step); // 打散格子，才像真的火花
          if (jx > 0 && jy > 0 && jx < off.width && jy < off.height && data[(jy * off.width + jx) * 4 + 3] > 128) pts.push([jx - off.width / 2, jy - off.height / 2]);
        }
      }
      pts.forEach(([dx, dy]) => {
        parts.push(P(cx, cy, 0, 0, {
          color: Math.random() < 0.8 ? GOLD : '#fff3d0', c2: EMBER, size: rand(1.7, 2.6), decay: 0, g: 0, fr: 1, hot: false,
          target: true, ox: cx + dx * 0.25 + rand(-20, 20), oy: cy + dy * 0.2 + rand(-14, 14), tx: cx + dx, ty: cy + dy, tt: rand(-0.12, 0), hold: rand(2.2, 2.9), flicker: 0.16
        }));
      });
      Sound.boom(1.6, 0, 1);
      start();
    }

    function salvo(n = 8) {
      for (let i = 0; i < n; i++) {
        setTimeout(() => { const p = Scene.at(Math.random(), Math.random()); launch(p.x, p.y, { size: rand(1.1, 1.5) }); }, i * 70);
      }
    }

    function start() {
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }

    function frame(ts) {
      const dt = Math.min(50, ts - last || 16.7);
      last = ts;
      const k = dt / 16.67;
      tune(dt, ts);

      // 讓舊畫面慢慢淡出：衝得快的光點自然拖出長尾巴，停下來就變成一個點
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.865, k)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      Scene.reflectBegin(ts, k);

      // 火箭：細細的金線往上爬，越高越慢
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.t += dt / 1000 / r.dur;
        const e = 1 - Math.pow(1 - Math.min(1, r.t), 1.9);
        r.px = r.x; r.py = r.y;
        r.x = r.sx + (r.tx - r.sx) * e;
        r.y = r.sy + (r.ty - r.sy) * e;
        const dim = r.tail ? 0.75 : 0.28;
        ctx.globalAlpha = dim * (1 - r.t * 0.55);
        ctx.strokeStyle = '#ffd9a0';
        ctx.lineWidth = r.tail ? 1.5 : 1;
        ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
        Scene.reflect(r.x, r.y, '#ffd9a0', dim * 0.8, 1.6);
        if (r.tail && Math.random() < 0.8 * k && parts.length < MAX) spark(r.x, r.y, 0, 0.35);
        if (r.t >= 1) {
          rockets.splice(i, 1);
          burst(r.x, r.y, r.type, r.color, r.size, r.quiet);
        }
      }

      // 光點
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.px = p.x; p.py = p.y;
        if (p.target) {
          p.tt += dt / 950;
          const e = 1 - Math.pow(1 - clamp(p.tt, 0, 1), 3);
          p.x = p.ox + (p.tx - p.ox) * e;
          p.y = p.oy + (p.ty - p.oy) * e;
          if (p.tt >= 1) {
            p.hold -= dt / 1000;
            if (p.hold <= 0) { // 停夠了，像金柳一樣灑下來
              p.target = false; p.vx = rand(-0.25, 0.25); p.vy = rand(-0.2, 0.3);
              p.g = 0.02; p.fr = 0.965; p.decay = rand(0.007, 0.012); p.emit = SMALL ? 0 : 0.05;
            }
          }
        } else {
          const f = Math.pow(p.fr, k);
          p.vx = p.vx * f + WIND * k; p.vy = p.vy * f + p.g * k;
          p.x += p.vx * k; p.y += p.vy * k;
          p.life -= p.decay * k;
          if (p.emit && p.life > 0.12 && parts.length < MAX && Math.random() < p.emit * k * Q) spark(p.x, p.y, p.vx * 0.12, p.vy * 0.12);
        }

        if (p.split && p.life < p.splitAt) {
          p.split = false; p.life = 0;
          const a0 = Math.random() * 1.57, v = Scene.radius(p.y) * 0.016;
          for (let j = 0; j < 4; j++) {
            const a = a0 + j * 1.571;
            parts.push(P(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, { color: p.sc, fr: 0.96, decay: rand(0.021, 0.027), size: 1.6 }));
          }
          Sound.boom(0.25, panOf(p.x), 0.25);
        }

        if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
        if (p.flash) { flashes.push(p); continue; }

        // 亮度：剛炸開最亮，後段慢慢暗；會閃的在尾聲才開始閃
        let alpha = p.spark ? p.life * 0.75 : Math.min(1, p.life * 1.7);
        if (p.flicker && (p.target ? p.tt >= 1 : p.life < 0.55) && Math.random() < p.flicker) alpha *= 0.22;
        // 顏色：白熱 → 本色 → 變色或餘燼
        let col = p.color;
        if (p.hot && !p.spark && p.life > 0.93) col = '#fff6e4';
        else if (p.c2 && p.life < (p.c2 === EMBER ? 0.3 : 0.5)) col = p.c2;
        const lv = p.spark ? (alpha > 0.35 ? 4 : 2) : Math.max(2, Math.round(alpha * 4) * 2);
        const key = col + '|' + lv + '|' + (p.size < 1.2 ? 1 : p.size < 1.9 ? 1.6 : 2.2);
        let seg = batches.get(key);
        if (!seg) { seg = []; batches.set(key, seg); }
        seg.push(p.px, p.py, p.x + 0.01, p.y + 0.01);
        if (!p.spark) Scene.reflect(p.x, p.y, col, alpha, p.size);
        // 長尾巴：記住走過的路，越舊越暗，金柳垂下來的金絲就是這樣來的
        if (p.tr && !REDUCED) {
          p.tc += dt;
          if (!p.th) p.th = [p.x, p.y];
          else if (p.tc > 90) { p.tc = 0; p.th.push(p.x, p.y); while (p.th.length > Math.max(4, Math.round(p.tr * 0.54 * Q)) * 2) p.th.splice(0, 2); }
          const h = p.th, m = h.length / 2;
          const tcol = p.c2 === EMBER || p.color === GOLD ? GOLD : p.color;
          for (let q = 0; q < m; q++) {
            const lvl = Math.min(4, 1 + Math.floor(((q + 1) / m) * 3.4 * Math.min(1, alpha + 0.25)));
            const tk = tcol + '|' + lvl;
            let ts2 = trails.get(tk);
            if (!ts2) { ts2 = []; trails.set(tk, ts2); }
            const last = q === m - 1;
            ts2.push(h[q * 2], h[q * 2 + 1], last ? p.x : h[q * 2 + 2], last ? p.y : h[q * 2 + 3]);
          }
        }
      }
      // 尾巴每一格都重畫，會和殘影疊加變亮，所以這裡用很低的透明度
      ctx.lineWidth = 1;
      ctx.lineCap = 'butt';
      trails.forEach((seg, key) => {
        const [color, l] = key.split('|');
        ctx.globalAlpha = 0.018 + l * 0.021;
        ctx.strokeStyle = color;
        ctx.beginPath();
        for (let j = 0; j < seg.length; j += 4) { ctx.moveTo(seg[j], seg[j + 1]); ctx.lineTo(seg[j + 2], seg[j + 3]); }
        ctx.stroke();
      });
      trails.clear();
      ctx.lineCap = SMALL || Q < 0.8 ? 'square' : 'round';
      const halo = !SMALL && Q > 0.85 && parts.length < 1700;
      batches.forEach((seg, key) => {
        const [color, a, size] = key.split('|');
        ctx.strokeStyle = color;
        ctx.beginPath();
        for (let j = 0; j < seg.length; j += 4) { ctx.moveTo(seg[j], seg[j + 1]); ctx.lineTo(seg[j + 2], seg[j + 3]); }
        if (halo && a > 3 && size > 1.2) { ctx.globalAlpha = (a / 8) * 0.09; ctx.lineWidth = size * 4.5; ctx.stroke(); } // 光暈
        ctx.globalAlpha = a / 8;
        ctx.lineWidth = +size;
        ctx.stroke();
      });
      batches.clear();
      for (const p of flashes) { // 炸開那一下的柔光
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.flash);
        gr.addColorStop(0, 'rgba(255,248,232,.85)'); gr.addColorStop(0.16, 'rgba(255,240,210,.34)'); gr.addColorStop(1, 'rgba(255,230,190,0)');
        ctx.globalAlpha = Math.max(0, p.life * p.life) * 0.5;
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.flash, 0, Math.PI * 2); ctx.fill();
        Scene.reflectGlow(p.x, p.y, p.flash, p.life, p.color);
      }
      flashes.length = 0;
      ctx.globalAlpha = 1;
      Scene.reflectEnd(cvs, DPR, Q, avg);
      Scene.drawSmoke(dt);

      if (!rockets.length && !parts.length && !Scene.smoking) {
        idleFrames++;
        if (idleFrames > 50) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.clearRect(0, 0, W, H);
          Scene.clearWater();
          raf = 0; idleFrames = 0;
          return;
        }
      } else idleFrames = 0;
      raf = requestAnimationFrame(frame);
    }

    const WIND = 0.0012; // 微風，和煙飄的方向一致
    /** 沿路掉落的小火花 */
    function spark(x, y, vx, vy) {
      parts.push(P(x, y, vx + rand(-0.12, 0.12), vy + rand(-0.08, 0.14), { color: SPARK, decay: rand(0.018, 0.045), g: 0.012, fr: 0.96, size: 0.9, spark: true, flicker: 0.3 }));
    }

    return {
      launch, burst, textBurst, salvo, mine,
      setPalette(p) { palette = p; },
      get size() { return { W, H }; },
      get count() { return parts.length + rockets.length; },
      get quality() { return Q; },
      randomLaunch(opts = {}) {
        const p = Scene.at(Math.random(), Math.random());
        launch(p.x, p.y, opts);
      }
    };
  })();

  /* ---------------------------------------------------------
     7. 頁面狀態與畫面更新
     --------------------------------------------------------- */
  const els = {
    tabs: $('#cityTabs'), skyline: $('#skyline'), hero: $('#hero'),
    statusTag: $('#statusTag'), focusOffset: $('#focusOffset'), focusName: $('#focusName'),
    focusLandmark: $('#focusLandmark'), focusDesc: $('#focusDesc'), focusNotice: $('#focusNotice'),
    localTime: $('#localTime'), localDate: $('#localDate'),
    cdLabel: $('#cdLabel'), cdH: $('#cdH'), cdM: $('#cdM'), cdS: $('#cdS'), cdSub: $('#cdSub'),
    nextUp: $('#nextUp'), board: $('#board'), simBadge: $('#simBadge'), toasts: $('#toasts'),
    stripCd: $('#liveStripCd'), stripTime: $('#liveStripTime'), stripNotice: $('#liveStripNotice')
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };

  let focusId = null;
  const tabEls = {}, rowEls = {};
  const passed = {};

  function buildTabs() {
    const groups = [
      { key: 'tw', label: '台灣主場' },
      { key: 'global', label: '環球跨年' }
    ];
    groups.forEach((g, gIdx) => {
      if (gIdx > 0) {
        const div = document.createElement('div');
        div.className = 'tab-divider';
        div.setAttribute('aria-hidden', 'true');
        els.tabs.appendChild(div);
      }
      const wrap = document.createElement('div');
      wrap.className = 'tab-group';
      wrap.dataset.group = g.key;
      const lbl = document.createElement('span');
      lbl.className = 'tg-label';
      lbl.textContent = g.label;
      const items = document.createElement('div');
      items.className = 'tg-items';
      CITIES.filter((c) => c.group === g.key).forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'city-tab';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-controls', 'hero');
        b.dataset.city = c.id;
        b.dataset.group = c.group;
        b.innerHTML = `<span class="ct-region"></span><span class="ct-name-wrap"><span class="ct-name-short"></span><span class="ct-name-full"></span></span><span class="ct-meta"><i class="ct-dot"></i><span class="ct-off"></span></span>`;
        b.querySelector('.ct-region').textContent = c.region;
        b.querySelector('.ct-name-short').textContent = c.shortName;
        b.querySelector('.ct-name-full').textContent = c.name;
        b.querySelector('.ct-off').textContent = fmtOffset(c.offset);
        b.addEventListener('click', () => setFocus(c.id, { burst: true }));
        items.appendChild(b);
        tabEls[c.id] = b;
      });
      wrap.append(lbl, items);
      els.tabs.appendChild(wrap);
    });
    els.tabs.addEventListener('keydown', (e) => {
      const idx = CITIES.findIndex((c) => c.id === focusId);
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % CITIES.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + CITIES.length) % CITIES.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = CITIES.length - 1;
      if (next != null) {
        e.preventDefault();
        setFocus(CITIES[next].id, { burst: false });
        tabEls[CITIES[next].id].focus();
      }
    });
  }

  function buildBoard() {
    CITIES.forEach((c, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'board-row';
      b.dataset.city = c.id;
      b.innerHTML = `<span class="br-idx">${i + 1}</span>
        <span class="br-main"><span class="br-name"></span><span class="br-time"></span></span>
        <span class="br-side"><span class="br-cd"></span><span class="br-badge"></span></span>`;
      b.querySelector('.br-name').textContent = `${c.name}（${fmtOffset(c.offset)}）`;
      b.addEventListener('click', () => {
        setFocus(c.id, { burst: true });
        els.hero.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
      });
      li.appendChild(b);
      els.board.appendChild(li);
      rowEls[c.id] = { row: b, time: b.querySelector('.br-time'), cd: b.querySelector('.br-cd'), badge: b.querySelector('.br-badge') };
    });
  }

  function applyTheme(c) {
    const root = document.documentElement.style;
    Object.entries(c.theme).forEach(([k, v]) => root.setProperty('--' + k, v));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#070911');
    root.setProperty('--glow', SCENES[c.id].glow);
    Fx.setPalette(c.fw);
  }

  /** 只橫向捲動分頁列，不會把整個頁面捲回最上面 */
  function scrollTabIntoView(tab) {
    const bar = els.tabs;
    const a = tab.getBoundingClientRect(), b = bar.getBoundingClientRect();
    const left = bar.scrollLeft + (a.left - b.left) - (bar.clientWidth - a.width) / 2;
    if (typeof bar.scrollTo === 'function') bar.scrollTo({ left: Math.max(0, left), behavior: REDUCED ? 'auto' : 'smooth' });
    else bar.scrollLeft = Math.max(0, left);
  }
  function setFocus(id, opts = {}) {
    const c = cityById(id);
    const changed = c.id !== focusId;
    focusId = c.id;
    applyTheme(c);

    CITIES.forEach((x) => {
      const sel = x.id === c.id;
      tabEls[x.id].setAttribute('aria-selected', String(sel));
      tabEls[x.id].tabIndex = sel ? 0 : -1;
      rowEls[x.id].row.classList.toggle('is-focus', sel);
    });
    document.querySelectorAll('.city-dot').forEach((g) => g.classList.toggle('is-focus', g.dataset.city === c.id));

    els.focusName.textContent = c.name;
    els.focusLandmark.textContent = c.landmark;
    els.focusDesc.textContent = c.desc;
    els.focusOffset.textContent = `${c.en} · ${fmtOffset(c.offset)}`;
    document.title = `${c.name}跨年倒數｜2026 → 2027 頂樓天台跨年派對`;

    if (changed) {
      Scene.show(c.id);
      scrollTabIntoView(tabEls[c.id]);
      try { history.replaceState(null, '', '#' + c.id); } catch (e) { /* file:// 某些瀏覽器不允許 */ }
    }
    if (opts.burst && changed) {
      const p = Scene.at(rand(0.45, 0.9), rand(0.15, 0.6));
      Fx.launch(p.x, p.y, { size: 0.9, quiet: 0.6 });
    }
    LiveTheater.onCityChange();
    render();
  }

  /** 煙火不在午夜施放的現場（淡水）：依時間自動顯示「還有多久／施放中／已結束」 */
  function fireworksNotice(c, t) {
    const f = c.fireworks;
    if (!f) return '';
    if (t < f.start) {
      const p = splitCeil(f.start - t);
      const days = Math.floor(p.total / 86400);
      const left = days > 0 ? `${days} 天 ${Math.floor((p.total % 86400) / 3600)} 小時` : hms(p);
      return `🎇 這裡的煙火不是午夜放！${f.label} 開始，還有 ${left}`;
    }
    if (t < f.end) return `🎇 煙火施放中！還有 ${hms(splitCeil(f.end - t)).slice(3)}`;
    return `這裡的煙火已在 ${f.label} 施放完畢，現在繼續倒數跨年`;
  }

  function render() {
    const t = now();
    const c = cityById(focusId);

    const notice = fireworksNotice(c, t);
    if (els.focusNotice.textContent !== notice) els.focusNotice.textContent = notice;
    els.focusNotice.hidden = !notice;

    // 焦點城市
    const lp = localParts(c, t);
    els.localTime.textContent = `${pad(lp.h)}:${pad(lp.mi)}:${pad(lp.s)}`;
    els.localDate.textContent = `${lp.y} 年 ${lp.mo} 月 ${lp.d} 日（星期${lp.wd}）`;
    const diff = targetOf(c) - t;
    const done = diff <= 0;
    els.hero.classList.toggle('is-done', done);
    els.hero.classList.toggle('final-minute', !done && diff <= 60000);
    els.statusTag.textContent = done ? '已跨年' : '倒數中';
    els.statusTag.classList.toggle('is-done', done);
    if (!done) {
      const p = splitCeil(diff);
      els.cdLabel.textContent = '距離當地 2027/01/01 00:00:00 還有';
      els.cdH.textContent = pad(p.h);
      els.cdM.textContent = pad(p.m);
      els.cdS.textContent = pad(p.s);
      const days = Math.floor(p.total / 86400);
      const hrs = Math.floor((p.total % 86400) / 3600);
      els.cdSub.textContent = days > 0 ? `大約還有 ${days} 天 ${hrs} 小時` : (p.total <= 60 ? '最後一分鐘，準備一起倒數！' : '今晚就要跨年了！');
    } else {
      const p = splitFloor(-diff);
      els.cdLabel.textContent = '已經跨入 2027 年';
      els.cdH.textContent = pad(p.h);
      els.cdM.textContent = pad(p.m);
      els.cdS.textContent = pad(p.s);
      els.cdSub.textContent = '新年快樂！這座城市已經在 2027 年了。';
    }

    // 紐約水晶球：最後 60 秒慢慢落下
    if (c.id === 'newyork') Scene.setBall(done ? 1 : (diff <= 60000 ? 1 - diff / 60000 : 0));

    // 直播劇院下方的單行倒數
    const strip = done ? `2027 +${hms(splitFloor(-diff))}` : hms(splitCeil(diff));
    if (els.stripCd.textContent !== strip) els.stripCd.textContent = strip;
    els.stripTime.textContent = `當地 ${pad(lp.mo)}/${pad(lp.d)} ${pad(lp.h)}:${pad(lp.mi)}`;
    els.stripNotice.textContent = notice;
    els.stripNotice.hidden = !notice;

    // 看板與分頁
    let nextCity = null;
    let nextMinDiff = Infinity;
    const justPassed = [];
    CITIES.forEach((x) => {
      const d = targetOf(x) - t;
      const isDone = d <= 0;
      const r = rowEls[x.id];
      const xp = localParts(x, t);
      r.time.textContent = `當地 ${pad(xp.mo)}/${pad(xp.d)} ${pad(xp.h)}:${pad(xp.mi)}:${pad(xp.s)}`;
      r.cd.textContent = isDone ? `+${hms(splitFloor(-d))}` : hms(splitCeil(d));
      r.badge.textContent = isDone ? '已跨年' : '倒數中';
      r.row.classList.toggle('is-done', isDone);
      tabEls[x.id].classList.toggle('is-done', isDone);
      const dot = document.querySelector(`.city-dot[data-city="${x.id}"]`);
      if (dot) dot.classList.toggle('is-done', isDone);
      if (!isDone && d < nextMinDiff) { nextMinDiff = d; nextCity = x; }

      // 跨年瞬間偵測
      if (isDone && passed[x.id] === false) justPassed.push(x);
      passed[x.id] = isDone;
    });
    // 台灣三個現場同一秒跨年：合成一次處理，不會連跳三個提示、疊三次煙火秀
    if (justPassed.length) onCityNewYear(justPassed);

    if (nextCity) {
      const p = splitCeil(targetOf(nextCity) - t);
      els.nextUp.innerHTML = '';
      els.nextUp.append('下一個跨年：');
      const strong = document.createElement('strong');
      strong.textContent = nextCity.name;
      els.nextUp.append(strong, `，還有 ${hms(p)}`);
    } else {
      els.nextUp.textContent = '八大跨年現場都已經跨入 2027 年，新年快樂！';
    }

    // 午夜線
    const mn = document.getElementById('midnight');
    if (mn) {
      const x = midnightLon(t) + 180;
      mn.setAttribute('transform', `translate(${x.toFixed(2)},0)`);
      const label = mn.querySelector('text');
      if (label) {
        const flip = x > MAP_W - 30;
        label.setAttribute('x', flip ? -2 : 2);
        label.setAttribute('text-anchor', flip ? 'end' : 'start');
      }
    }

    // 真實倒數最後 10 秒：自動開啟倒數畫面
    // 看直播時不用大畫面蓋住直播，改在直播視窗角落倒數
    LiveTheater.tick(diff);
    Awake.set(LiveTheater.active || Show.active || (diff > -120000 && diff < 15 * 60000));
    if (!done && diff <= 10000 && !Show.active && !Show.dismissed[c.id] && !LiveTheater.active) Show.startReal(c);
  }

  function onCityNewYear(list) {
    const focusHit = list.find((x) => x.id === focusId);
    const c = focusHit || list[0];
    toast(list.length > 1 ? `🎇 ${list.map((x) => x.shortName).join('、')} 一起跨入 2027 年！` : `🎇 ${c.name} 已經跨入 2027 年！`);
    if (Show.active) return; // 煙火秀自己會處理
    if (c.id === focusId && LiveTheater.active) { // 正在看直播：只在直播視窗旁邊放幾發，不蓋住畫面
      const r = $('#liveStage').getBoundingClientRect();
      const { W } = Fx.size;
      const left = r.left > 160;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          const x = left ? rand(0.1, 0.9) * r.left : rand(0.1, 0.9) * W;
          const y = left ? rand(0.12, 0.4) * window.innerHeight : Math.max(30, r.top * rand(0.3, 0.8));
          if (left || r.top > 80) Fx.launch(x, y, { size: rand(0.9, 1.2), sx: x });
        }, i * 260);
      }
      return;
    }
    if (c.id === focusId) Show.finale(c);
    else {
      Fx.setPalette(c.fw);
      Fx.salvo(4);
      setTimeout(() => Fx.setPalette(cityById(focusId).fw), 600);
    }
  }

  function toast(msg) {
    const d = document.createElement('div');
    d.className = 'toast';
    d.textContent = msg;
    els.toasts.appendChild(d);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 400); }, 3800);
    while (els.toasts.children.length > 3) els.toasts.firstChild.remove();
  }

  /* ---------------------------------------------------------
     8. 跨年煙火秀（預覽 5 秒倒數 / 真實最後 10 秒）
     --------------------------------------------------------- */
  /** 純淨模式：收起所有介面，只留夜景、煙火和倒數。動一下滑鼠或碰一下螢幕，就會出現「顯示選單」 */
  const Clean = {
    on: false, by: null, timer: 0, y: 0,
    btn: $('#cleanBtn'), exit: $('#cleanExit'),
    set(on, by = 'user') {
      if (on === this.on) return;
      this.on = on; this.by = on ? by : null;
      if (on) this.y = window.scrollY;
      document.body.classList.toggle('clean-mode', on);
      this.btn.setAttribute('aria-pressed', String(on));
      window.scrollTo({ top: on ? 0 : this.y, behavior: 'instant' });
      if (on) this.wake();
      else { clearTimeout(this.timer); document.body.classList.remove('clean-awake'); }
    },
    wake() {
      if (!this.on) return;
      document.body.classList.add('clean-awake');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => document.body.classList.remove('clean-awake'), 3200);
    },
    leave() {
      if (Show.active || !Show.ov.hidden) Show.close();
      this.set(false);
      this.btn.focus({ preventScroll: true });
    }
  };
  Clean.btn.addEventListener('click', () => Clean.set(true));
  Clean.exit.addEventListener('click', () => Clean.leave());
  ['pointermove', 'pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => Clean.wake(), { passive: true }));

  const Show = {
    active: false, mode: null, city: null, timers: [], iv: 0, dismissed: {},
    ov: $('#showOverlay'), kicker: $('#showKicker'), num: $('#showNum'), sub: $('#showSub'),
    btnClose: $('#showClose'), btnReplay: $('#showReplay'),

    later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },
    clearAll() { this.timers.forEach(clearTimeout); this.timers = []; clearInterval(this.iv); this.iv = 0; },

    open() {
      Clean.set(true, 'show');
      this.ov.hidden = false;
      this.ov.classList.remove('done', 'sky');
      // 先讓 hidden 移除生效，再加淡入
      requestAnimationFrame(() => this.ov.classList.add('on'));
      document.body.classList.add('show-on');
      this.btnReplay.hidden = true;
      Clean.exit.focus({ preventScroll: true });
    },
    close() {
      if (this.mode === 'real' && this.city) this.dismissed[this.city.id] = true;
      this.clearAll();
      this.active = false; this.mode = null;
      this.ov.classList.remove('on');
      document.body.classList.remove('show-on');
      setTimeout(() => { if (!this.active) this.ov.hidden = true; }, 450);
      if (Clean.by === 'show') Clean.set(false);
      $('#previewBtn').focus({ preventScroll: true });
    },
    showNum(text, isYear = false) {
      this.num.textContent = text;
      this.num.classList.toggle('is-year', isYear);
      this.num.classList.remove('pop');
      void this.num.offsetWidth; // 重新觸發動畫
      this.num.classList.add('pop');
    },
    countBeat(n) {
      this.showNum(String(n));
      Sound.tick(false);
      const p = Scene.at(rand(0.12, 0.88), rand(0.05, 0.7));
      Fx.launch(p.x, p.y, { size: 0.7, quiet: 0.5, type: pick(['peony', 'chrys', 'saturn']) });
    },

    startPreview() {
      if (this.active) return;
      const c = cityById(focusId);
      this.active = true; this.mode = 'preview'; this.city = c;
      this.open();
      this.kicker.textContent = `跨年倒數模擬 · ${c.name}`;
      this.sub.textContent = '一起倒數！';
      this.countBeat(5);
      for (let i = 1; i <= 4; i++) this.later(() => this.countBeat(5 - i), i * 1000);
      this.later(() => this.finale(c), 5000);
    },

    startReal(c) {
      this.active = true; this.mode = 'real'; this.city = c;
      this.open();
      this.kicker.textContent = `${c.name} 跨年倒數 · 即時`;
      this.sub.textContent = '最後 10 秒，一起倒數！';
      let lastShown = null;
      const step = () => {
        const left = Math.ceil((targetOf(c) - now()) / 1000);
        if (left <= 0) {
          clearInterval(this.iv); this.iv = 0;
          this.finale(c);
        } else if (left !== lastShown) {
          lastShown = left;
          this.countBeat(left);
        }
      };
      step();
      this.iv = setInterval(step, 100);
    },

    finale(c) {
      if (!this.active) { this.active = true; this.mode = 'finale'; this.open(); }
      this.city = c;
      this.kicker.textContent = c.name;
      this.showNum('2027', true);
      this.sub.textContent = '新年快樂！Happy New Year！';
      Sound.tick(true);
      Sound.cheer();
      const { W, H } = Fx.size;
      Fx.salvo(SMALL ? 6 : 10);
      // 大字先退場，把天空讓給煙火拼成的 2027
      this.later(() => this.ov.classList.add('sky'), 1150);
      this.later(() => Fx.textBurst('2027', W / 2, H * 0.3), 1300);
      const total = REDUCED ? 6000 : 16000;
      let t = 900;
      while (t < total) {
        const prog = t / total;
        this.later(() => {
          const n = prog > 0.8 ? 3 : prog > 0.45 ? 2 : 1;
          for (let i = 0; i < n; i++) Fx.randomLaunch({ size: rand(0.9, 1.4) });
        }, t);
        t += Math.max(170, 700 - prog * 560);
      }
      // 高潮：岸邊噴出扇形彗星，最後用一整排大金柳收尾
      [0.42, 0.66].forEach((q) => [0.14, 0.38, 0.62, 0.86].forEach((fx, i) => this.later(() => {
        const base = Scene.baseFor(fx * W, H * 0.3);
        if (base != null && !REDUCED) Fx.mine(fx * W, base, SMALL ? 5 : 7);
      }, total * q + i * 130)));
      this.later(() => { Fx.salvo(SMALL ? 5 : 8); Sound.cheer(); }, total * 0.86);
      const row = SMALL ? [0.22, 0.5, 0.78] : [0.1, 0.3, 0.5, 0.7, 0.9];
      row.forEach((fx, i) => this.later(() => {
        const p = Scene.at(fx, 0.25 + (i % 2) * 0.2);
        Fx.launch(p.x, p.y, { type: 'willow', size: SMALL ? 1.25 : 1.4, tail: true });
      }, total + Math.abs(i - (row.length - 1) / 2) * 160));
      this.later(() => {
        this.btnReplay.hidden = false;
        this.btnClose.textContent = '回到倒數牆';
        this.ov.classList.remove('sky');
        this.ov.classList.add('done');
        this.sub.textContent = '願你的 2027 一路閃亮！';
      }, total + 2500);
      // 真的跨年後沒有人操作，就自動回到倒數牆，繼續迎接下一個現場
      if (this.mode !== 'preview') this.later(() => this.close(), total + 22000);
    }
  };

  $('#previewBtn').addEventListener('click', () => Show.startPreview());
  Show.btnClose.addEventListener('click', () => Show.close());
  Show.btnReplay.addEventListener('click', () => {
    Show.clearAll(); Show.active = false; Show.mode = null;
    Show.startPreview();
  });

  /* ---------------------------------------------------------
     9. 點擊畫面施放煙火
     --------------------------------------------------------- */
  const NO_BURST = 'button, a, input, textarea, select, label, [role="button"], [role="tab"], .modal, .audio-panel, .live-stage, .live-fallback-bar';
  // 用「按下＋放開、沒有拖動」判斷點擊，手機上滑動捲頁時不會誤放煙火
  let downAt = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) { downAt = null; return; }
    if (e.target.closest && e.target.closest(NO_BURST)) { downAt = null; return; }
    downAt = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
  });
  document.addEventListener('pointerup', (e) => {
    const d = downAt; downAt = null;
    if (!d || d.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12 || performance.now() - d.t > 600) return;
    Fx.launch(e.clientX, e.clientY, { sx: clamp(e.clientX + rand(-60, 60), 10, Fx.size.W - 10) });
  });
  document.addEventListener('pointercancel', () => { downAt = null; });

  // 背景偶爾冒出小煙火，讓畫面一直有節慶感
  if (!REDUCED) {
    setInterval(() => {
      if (document.hidden || Show.active || LiveTheater.active || Fx.count > 300 || !Scene.visible()) return;
      if (Math.random() < 0.7) {
        const p = Scene.at(Math.random(), Math.random() * 0.8);
        Fx.launch(p.x, p.y, { size: rand(0.55, 0.8), quiet: 0.35 });
      }
    }, 4200);
  }

  /* ---------------------------------------------------------
     10. 音效介面
     --------------------------------------------------------- */
  const VOL_KEY = 'ny2027-wall-vol';
  function bindAudio(btnId, volId, kind, volKey) {
    const btn = $(btnId), vol = $(volId);
    const paint = () => {
      const on = btn.getAttribute('aria-pressed') === 'true';
      btn.querySelector('.audio-state').textContent = on ? '開' : '關';
      vol.style.setProperty('--fill', vol.value + '%');
    };
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      if (kind === 'sfx') Sound.setSfx(on); else Sound.setAmb(on);
      paint();
      if (on && kind === 'sfx') toast('煙火音效已開啟，點畫面試試看');
      if (on && kind === 'amb') toast('跨年現場的歡呼聲來了');
    });
    vol.addEventListener('input', () => {
      Sound.setVol(volKey, vol.value / 100);
      paint();
      saveVol();
    });
    Sound.setVol(volKey, vol.value / 100);
    paint();
  }
  function saveVol() {
    store.set(VOL_KEY, JSON.stringify({ sfx: +$('#sfxVol').value, amb: +$('#ambVol').value }));
  }
  try {
    const v = JSON.parse(store.get(VOL_KEY) || 'null');
    if (v && Number.isFinite(v.sfx)) $('#sfxVol').value = clamp(v.sfx, 0, 100);
    if (v && Number.isFinite(v.amb)) $('#ambVol').value = clamp(v.amb, 0, 100);
  } catch (e) { /* 忽略 */ }
  bindAudio('#sfxToggle', '#sfxVol', 'sfx', 'sfxVol');
  bindAudio('#ambToggle', '#ambVol', 'amb', 'ambVol');

  /* ---------------------------------------------------------
     11. 許願燈籠牆（localStorage）
     --------------------------------------------------------- */
  const Wish = (() => {
    const KEY = 'ny2027-wall-wishes-v1';
    const NAME_KEY = 'ny2027-wall-nick';
    const MAX = 120;
    const DEMOS = [
      { id: 'demo-1', name: '貓奴小雨', text: '希望家裡的主子 2027 年願意讓我多摸三秒，還有存到人生第一桶金！', ts: Date.UTC(2026, 11, 20, 4, 12), demo: true },
      { id: 'demo-2', name: '阿凱', text: '想帶爸媽去北海道看雪，把一直說「下次再去」的旅行補回來。', ts: Date.UTC(2026, 11, 21, 13, 30), demo: true },
      { id: 'demo-3', name: '熬夜冠軍', text: '2027 每天 12 點前睡覺……好啦，至少一週做到三天。', ts: Date.UTC(2026, 11, 22, 16, 45), demo: true },
      { id: 'demo-4', name: '小芸', text: '願我在乎的人都平安健康，煩惱少一點、笑容多一點。', ts: Date.UTC(2026, 11, 23, 9, 5), demo: true },
      { id: 'demo-5', name: '新手工程師', text: '程式一次就跑過、Bug 自己消失，順便找到一份喜歡的工作！', ts: Date.UTC(2026, 11, 24, 11, 20), demo: true }
    ];
    const COLORS = [['#ff8a3d', '#e3262f'], ['#ffb347', '#f0532b'], ['#ff7aa8', '#d61f5c'], ['#ffd166', '#f08a24'], ['#ff9a5a', '#c81d3a']];
    const sky = $('#lanterns'), form = $('#wishForm'), nameIn = $('#wishName'), textIn = $('#wishText');
    const msg = $('#wishMsg'), lenEl = $('#wishLen'), countEl = $('#wishCount'), note = $('#storageNote');
    const modal = $('#wishModal'), wmName = $('#wmName'), wmText = $('#wmText'), wmMeta = $('#wmMeta'), wmDelete = $('#wmDelete');
    let wishes = [];
    let canStore = true;
    let openId = null, lastFocus = null;

    const valid = (w) => !!w && typeof w.id === 'string' && typeof w.name === 'string' && typeof w.text === 'string' && w.name.trim() !== '' && w.text.trim() !== '';
    const tidy = (w) => ({ id: w.id, name: cut(w.name, 12), text: cut(w.text, 60), ts: Number.isFinite(w.ts) ? w.ts : Date.now(), demo: w.demo === true });
    /** 以「字」為單位截斷，emoji 不會被切成亂碼 */
    function cut(str, n) { return Array.from(str).slice(0, n).join(''); }
    const charLen = (str) => Array.from(str).length;
    const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

    function load() {
      const demos = () => DEMOS.map((d) => ({ ...d }));
      let raw;
      try { raw = localStorage.getItem(KEY); } catch (e) { canStore = false; wishes = demos(); return; }
      if (raw === null) { wishes = demos(); save(); return; }
      let arr = null;
      try { arr = JSON.parse(raw); } catch (e) { arr = null; }
      if (Array.isArray(arr)) {
        wishes = arr.filter(valid).map(tidy).slice(-MAX);
      } else { // 資料損壞：回到示範願望並覆寫
        wishes = demos();
        save();
      }
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(wishes.slice(-MAX))); canStore = true; }
      catch (e) { canStore = false; }
      note.hidden = canStore;
    }

    function lanternEl(w, isNew) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lantern' + (w.demo ? ' is-demo' : '') + (isNew ? ' is-new' : '');
      b.dataset.id = w.id;
      const h = hash(w.id);
      const [c1, c2] = COLORS[h % COLORS.length];
      b.style.setProperty('--c1', c1);
      b.style.setProperty('--c2', c2);
      b.style.setProperty('--dur', (5 + (h % 30) / 10).toFixed(1) + 's');
      b.style.setProperty('--delay', (-(h % 50) / 10).toFixed(1) + 's');
      b.setAttribute('aria-label', `${w.name} 的願望：${w.text}`);
      b.innerHTML = '<span class="lt-cap"></span><span class="lt-body"><span class="lt-name"></span><span class="lt-text"></span></span><span class="lt-base"></span><span class="lt-tassel"></span>';
      b.querySelector('.lt-name').textContent = w.name;
      b.querySelector('.lt-text').textContent = w.text;
      b.addEventListener('click', () => openModal(w.id, b));
      return b;
    }

    function render(newId) {
      sky.innerHTML = '';
      const list = wishes.slice().reverse(); // 新的在前面
      list.forEach((w) => sky.appendChild(lanternEl(w, w.id === newId)));
      const mine = wishes.filter((w) => !w.demo).length;
      countEl.textContent = `夜空中有 ${wishes.length} 盞願望燈籠` + (mine ? `，其中 ${mine} 盞是你放的` : '');
    }

    function fmtTs(ts) {
      const d = new Date(ts);
      return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function openModal(id, from) {
      const w = wishes.find((x) => x.id === id);
      if (!w) return;
      openId = id; lastFocus = from || document.activeElement;
      wmName.textContent = `${w.name} 的 2027 願望`;
      wmText.textContent = w.text;
      wmMeta.textContent = w.demo ? '示範願望' : `放飛時間：${fmtTs(w.ts)}`;
      wmDelete.hidden = !!w.demo;
      wmDelete.dataset.confirm = '';
      wmDelete.textContent = '撤下這盞燈籠';
      modal.hidden = false;
      $('#wmClose').focus();
    }
    function closeModal() {
      modal.hidden = true; openId = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }


    function init() {
      load();
      note.hidden = canStore;
      const savedNick = store.get(NAME_KEY);
      if (savedNick) nameIn.value = cut(savedNick, 12);
      render();

      textIn.addEventListener('input', () => { lenEl.textContent = `${charLen(textIn.value)}/60`; });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = cut(nameIn.value.replace(/\s+/g, ' ').trim(), 12);
        const text = cut(textIn.value.replace(/\s+/g, ' ').trim(), 60);
        msg.classList.remove('is-error');
        if (!name) { msg.textContent = '先寫個暱稱，燈籠才知道是誰的願望喔。'; msg.classList.add('is-error'); nameIn.focus(); return; }
        if (!text) { msg.textContent = '願望還是空白的，寫一句就好！'; msg.classList.add('is-error'); textIn.focus(); return; }
        const w = { id: 'w-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, text, ts: Date.now(), demo: false };
        wishes.push(w);
        if (wishes.length > MAX) wishes = wishes.slice(-MAX);
        save();
        store.set(NAME_KEY, name);
        render(w.id);
        textIn.value = ''; lenEl.textContent = '0/60';
        msg.textContent = canStore ? '你的願望燈籠升空了！它會一直留在這個瀏覽器裡。' : '燈籠升空了！不過這個瀏覽器存不了資料，關掉頁面後就會消失。';
        const el = sky.querySelector(`[data-id="${w.id}"]`);
        if (el) {
          el.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
          setTimeout(() => {
            const r = el.getBoundingClientRect();
            Fx.launch(r.left + r.width / 2, Math.max(40, r.top - 40), { type: pick(['chrys', 'peony', 'brocade']), size: 0.9 });
          }, 900);
        }
      });

      $('#wmClose').addEventListener('click', closeModal);
      // 卡片開著時，Tab 鍵只在卡片裡的按鈕之間循環
      modal.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const items = [...modal.querySelectorAll('button')].filter((b) => !b.hidden);
        if (!items.length) return;
        const first = items[0], lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      });
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
      wmDelete.addEventListener('click', () => {
        if (!openId) return;
        if (wmDelete.dataset.confirm !== 'yes') {
          wmDelete.dataset.confirm = 'yes';
          wmDelete.textContent = '確定撤下？再按一次';
          return;
        }
        wishes = wishes.filter((w) => w.id !== openId);
        save();
        closeModal();
        render();
        toast('這盞燈籠已經撤下');
      });
    }

    return { init, closeModal, get isOpen() { return !modal.hidden; } };
  })();

  /* ---------------------------------------------------------
     12. 雙模式：天台夜空 ⇄ 現場直播
     ・每個現場可以有好幾個鏡頭：你貼的網址排最前面，再來是內建頻道
     ・用 YouTube 官方播放器介面隨時看鏡頭狀態：
       連不上、太慢、卡住、畫面凍結、直播結束、不給內嵌 → 自動換下一個鏡頭
     ・全部鏡頭都不行 → 顯示說明卡，60 秒後自動再試
     ・網路斷線 → 先停播放，網路回來自動接回原本的鏡頭
     --------------------------------------------------------- */
  const LIVE_KEY = 'ny2027-wall-live-v2';
  const LIVE_KEY_OLD = 'ny2027-wall-live-v1';
  const MAX_USER_CAMS = 5;
  const ytSearch = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q) + '&sp=EgJAAQ%253D%253D';
  // 內建鏡頭皆於 2026/12/29 查過 YouTube：影片存在，而且允許嵌入。
  // ・opens：預定開播時間（UTC）。還沒到就先看後面的鏡頭，時間到了自動切過去。
  // ・kind: 'channel' 只有在那個頻道「剛好只有一場直播」時才播得出來（YouTube 的限制），
  //   所以同時開很多場直播的頻道，要填影片 ID。
  // ・hint：全部都還沒開播時，在說明卡告訴訪客幾點會有畫面。
  const LIVE_SOURCES = {
    taipei: {
      search: ytSearch('台北101 2027 跨年煙火 直播'),
      cams: [
        { kind: 'video', id: 'z_fY1pj1VBw', label: '象山看台北', note: '台北觀光即時影像，24 小時，從象山看市區' },
        { kind: 'video', id: 'Ndo_8RuefH4', label: '大稻埕碼頭', note: '台北觀光即時影像，24 小時' }
      ]
    },
    kaohsiung: {
      search: ytSearch('高雄 義大世界 2027 跨年煙火 直播'),
      hint: '民視的義大煙火直播預定 12/31 晚上 23:50 開始，開播後會自動接上',
      cams: [
        { kind: 'video', id: 'RIeUDy29hOM', label: '民視新聞網', note: '義大摩天輪 999 秒煙火秀直播', opens: Date.UTC(2026, 11, 31, 15, 50) },
        { kind: 'channel', id: 'UC8AYRa4pHnubAmXr5sQHLNg', label: '義大官方', note: '義大官方頻道，跨年當晚開播時才看得到' }
      ]
    },
    tamsui: {
      search: ytSearch('淡水 八里 跨河煙火 2027 直播'),
      cams: [
        { kind: 'video', id: 'l5mabHqwmkk', label: '鏡新聞', note: '新北 1314 跨河煙火直播', opens: Date.UTC(2026, 11, 31, 12, 27) },
        { kind: 'video', id: '4GCKjl4jDhg', label: '淡水渡船頭', note: '紅樹林有線電視，淡水河岸即時影像' }
      ]
    },
    newyork: {
      search: ytSearch('Times Square New Year 2027 Ball Drop Live'),
      cams: [
        { kind: 'video', id: '-tnmvCBkvCQ', label: 'EarthCam 跨年直播', note: '時代廣場 2027 跨年活動', opens: Date.UTC(2026, 11, 31, 23, 0) },
        { kind: 'video', id: 'ZxCeWQ3Lcig', label: '時代廣場北側', note: 'EarthCam 24 小時鏡頭' },
        { kind: 'video', id: 'KHy_n-EMWY8', label: '時代廣場路口', note: 'EarthCam 24 小時鏡頭' }
      ]
    },
    kawaguchiko: {
      search: ytSearch('河口湖 富士山 ライブカメラ 花火'),
      cams: [
        { kind: 'video', id: 'bdUbACCWmoY', label: '河口湖大石公園', note: '河口湖有線電視，隔著湖看富士山' },
        { kind: 'video', id: '1cnReFAU04k', label: '河口湖富士山', note: '河口湖有線電視，24 小時' }
      ]
    },
    dubai: {
      search: ytSearch('Dubai Burj Khalifa New Year 2027 Fireworks Live'),
      hint: '官方直播預定台灣時間 1/1 凌晨 1:00 開始，開播後會自動接上',
      cams: [
        { kind: 'video', id: 'e9eUa-Ab06Q', label: 'Emaar 官方直播', note: '哈里發塔主辦單位的官方跨年直播', opens: Date.UTC(2026, 11, 31, 17, 0) },
        { kind: 'channel', id: 'UCmLHH1rBEEGNhvR8iFZhBgw', label: 'Emaar 官方頻道', note: '官方換了直播網址時的備用', opens: Date.UTC(2026, 11, 31, 17, 0) }
      ]
    },
    london: {
      search: ytSearch('London New Year 2027 Fireworks Live'),
      hint: 'Sky News 全球跨年直播預定台灣時間 12/31 下午 2:30 開始，倫敦專場是 1/1 凌晨 4:00，開播後會自動接上',
      cams: [
        { kind: 'video', id: 'KmsQLjuSmh0', label: '倫敦煙火專場', note: 'Manchester Evening News 的倫敦跨年煙火直播', opens: Date.UTC(2026, 11, 31, 20, 0) },
        { kind: 'video', id: 'q4VMCe9NDug', label: 'Sky News', note: '全球跨年煙火連播，不一定正在播倫敦', opens: Date.UTC(2026, 11, 31, 6, 30) },
        { kind: 'channel', id: 'UCrjyygMS1KNuL10AT5AIcBQ', label: 'Livestream Events', note: '英國的活動直播頻道，去年播過倫敦跨年' }
      ]
    },
    sydney: {
      search: ytSearch('Sydney Harbour New Year 2027 Fireworks Live'),
      cams: [
        { kind: 'video', id: 'AqN4OWOlQkA', label: 'ABC 午夜煙火', note: '澳洲 ABC 的雪梨午夜煙火直播，可能限制海外觀看', opens: Date.UTC(2026, 11, 31, 12, 55) },
        { kind: 'video', id: '5uZa3-RMFos', label: '雪梨港灣', note: 'WebcamSydney 24 小時鏡頭' }
      ]
    }
  };
  const CAM_LETTERS = 'ABCDEFGH';
  const YT_ERRORS = {
    2: '直播網址有誤',
    5: '這台裝置的瀏覽器播不了這個影片',
    100: '直播已結束或被移除',
    101: '頻道不允許在其他網站播放',
    150: '頻道不允許在其他網站播放',
    153: 'YouTube 拒絕在這個頁面播放（直接開檔案時常見）'
  };

  /** 解析貼上的文字：影片網址、11 碼影片 ID、或 /channel/UC… 頻道網址 */
  function parseYouTube(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return { kind: 'video', id: s };
    if (/^UC[a-zA-Z0-9_-]{22}$/.test(s)) return { kind: 'channel', id: s };
    let m = s.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|live\/|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})(?![a-zA-Z0-9_-])/);
    if (m) return { kind: 'video', id: m[1] };
    m = s.match(/youtube\.com\/(?:embed\/live_stream\?channel=|channel\/)(UC[a-zA-Z0-9_-]{22})/);
    if (m) return { kind: 'channel', id: m[1] };
    return null;
  }

  const LiveTheater = (() => {
    let dom = {};
    let active = false;
    let custom = {};          // { 現場id: [{kind,id}] }
    let cams = [];            // 目前現場的鏡頭清單
    let idx = 0;              // 正在用第幾個鏡頭
    let failed = {};          // 這一輪失敗過的鏡頭 { idx: 原因 }
    let player = null, frame = null;
    let attempt = 0;          // 每次連線都 +1，舊鏡頭的回報就會被忽略
    let timers = [];
    let watch = 0;            // 卡住偵測的計時器
    let quick = 0;            // 等第一個畫面時的快速檢查
    let retryAt = 0, retryIv = 0;
    let waitingOnline = false;
    let playing = false, everPlayed = false, bufferSince = 0, lastTime = -1, frozenSince = 0;
    let basicMode = false;
    let manual = false;       // 鏡頭是使用者自己選的，就不自動換回主鏡頭
    let wantSound = false;    // 使用者開過聲音，換鏡頭後自動再打開
    let soundSettled = false;
    let inAd = false, preTime = 0, lastMove = 0; // 還沒開播、但播放秒數一直在走＝YouTube 在播片頭廣告
    const blocked = {};            // YouTube 明確拒絕播放的影片（例如地區限制），不再回頭試，免得又重播一次廣告
    const rechecked = {};     // 已經做過的「回頭找主鏡頭」
    const RECHECK_MIN = [30, 8]; // 不排在最後幾分鐘：換鏡頭會重播廣告，可能錯過倒數
    let api = 'idle';         // idle / loading / ready / failed
    let apiWaiters = [];

    const isFile = location.protocol === 'file:';
    const slowNet = () => {
      const c = navigator.connection;
      return !!(c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || '')));
    };
    const F = () => (slowNet() ? 1.6 : 1);
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; clearInterval(watch); watch = 0; clearInterval(quick); quick = 0; };
    const camName = (i) => `鏡頭 ${CAM_LETTERS[i] || i + 1}`;
    const srcOf = (id) => LIVE_SOURCES[id] || { search: ytSearch(cityById(id).name + ' 跨年 直播'), cams: [] };
    const watchUrl = (cam) => (cam.kind === 'video'
      ? `https://www.youtube.com/watch?v=${cam.id}`
      : `https://www.youtube.com/channel/${cam.id}/live`);

    /* ---- 存檔 ---- */
    function loadSaved() {
      custom = {};
      try {
        const raw = store.get(LIVE_KEY);
        if (raw) {
          const o = JSON.parse(raw);
          if (o && typeof o === 'object') {
            Object.keys(o).forEach((k) => {
              if (!Array.isArray(o[k])) return;
              const list = o[k].map((x) => x && parseYouTube(x.id)).filter(Boolean);
              if (list.length) custom[k] = list.slice(0, MAX_USER_CAMS);
            });
          }
        } else {
          // 舊版只存一個影片 ID，自動搬過來
          const old = JSON.parse(store.get(LIVE_KEY_OLD) || 'null');
          if (old && typeof old === 'object') {
            Object.keys(old).forEach((k) => { const v = parseYouTube(old[k]); if (v) custom[k] = [v]; });
            saveCustom();
          }
        }
      } catch (e) { custom = {}; }
    }
    function saveCustom() { store.set(LIVE_KEY, JSON.stringify(custom)); }

    function camsFor(id) {
      const mine = (custom[id] || []).map((c) => ({ ...c, label: '你貼的直播', user: true }));
      const builtIn = srcOf(id).cams.filter((b) => !mine.some((m) => m.kind === b.kind && m.id === b.id));
      return mine.concat(builtIn.map((c) => ({ ...c })));
    }

    /* ---- YouTube 播放器介面（第一次打開直播才載入） ---- */
    function loadApi() {
      return new Promise((resolve) => {
        if (window.YT && window.YT.Player) { api = 'ready'; resolve(true); return; }
        if (api === 'failed') { resolve(false); return; }
        apiWaiters.push(resolve);
        if (api === 'loading') return;
        api = 'loading';
        const done = (ok) => {
          if (api !== 'loading') return;
          api = ok ? 'ready' : 'failed';
          apiWaiters.splice(0).forEach((r) => r(ok));
        };
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prev === 'function') { try { prev(); } catch (e) { /* 忽略 */ } }
          done(true);
        };
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = () => { s.remove(); done(false); };
        document.head.appendChild(s);
        setTimeout(() => done(false), 10000 * F());
      });
    }

    /* ---- 畫面 ---- */
    function setBadge(state, text) { dom.badge.dataset.state = state; dom.badge.textContent = text; }
    function setSlow(msg) { dom.slow.textContent = msg || ''; dom.slow.hidden = !msg; }
    /** 等待小煙火：YouTube 還沒有畫面時才出現；廣告或直播一開始就收掉，不擋「略過」 */
    function showLoading(text) { dom.loading.classList.remove('is-slow'); dom.loadingText.textContent = text; dom.loading.hidden = false; }
    function hideLoading() { dom.loading.hidden = true; }
    /** 等太久：背景變半透明，萬一 YouTube 在等人按播放鍵，訪客才看得到 */
    function slowLoading() {
      if (dom.loading.hidden) return;
      dom.loading.classList.add('is-slow');
      dom.loadingText.textContent = '網路有點慢，再等一下下…（看到播放鍵可以按）';
    }
    function hideCard() { dom.card.hidden = true; dom.cardActions.innerHTML = ''; }
    function showCard({ kicker, title, desc, actions = [] }) {
      hideLoading();
      dom.cardKicker.textContent = kicker || '';
      dom.cardTitle.textContent = title || '';
      dom.cardDesc.textContent = desc || '';
      dom.cardActions.innerHTML = '';
      actions.forEach((a) => {
        const el = document.createElement(a.href ? 'a' : 'button');
        el.className = 'btn ls-btn ' + (a.primary ? 'btn-primary' : 'btn-ghost');
        el.textContent = a.label;
        if (a.href) { el.href = a.href; el.target = '_blank'; el.rel = 'noopener noreferrer'; }
        else { el.type = 'button'; el.addEventListener('click', a.onClick); }
        if (a.id) el.dataset.act = a.id;
        dom.cardActions.appendChild(el);
      });
      dom.card.hidden = false;
    }
    function renderCams() {
      dom.cams.innerHTML = '';
      dom.cams.hidden = cams.length < 2;
      dom.nextBtn.hidden = cams.length < 2;
      cams.forEach((cam, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'live-cam';
        const st = failed[i] ? (failed[i] === NOT_OPEN ? 'soon' : 'bad') : (i === idx ? (playing ? 'on' : 'try') : 'wait');
        b.dataset.state = st;
        b.setAttribute('aria-pressed', String(i === idx));
        b.title = cam.note || cam.label;
        const txt = { on: '播放中', try: '連線中', bad: '連不上', soon: '未開播', wait: '備用' }[st];
        b.innerHTML = '<i aria-hidden="true"></i><span class="lcm-name"></span><span class="lcm-st"></span>';
        b.querySelector('.lcm-name').textContent = `${camName(i)}・${cam.label}`;
        b.querySelector('.lcm-st').textContent = txt;
        b.addEventListener('click', () => { pickFirst(); delete failed[i]; manual = true; connect(i, 'manual'); });
        dom.cams.appendChild(b);
      });
    }
    function renderSaved() {
      const list = custom[focusId] || [];
      dom.saved.innerHTML = '';
      list.forEach((cam, i) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = `${camName(i)}：${cam.kind === 'video' ? 'youtu.be/' + cam.id : '頻道 ' + cam.id}`;
        const x = document.createElement('button');
        x.type = 'button';
        x.className = 'live-saved-x';
        x.textContent = '移除';
        x.setAttribute('aria-label', `移除 ${camName(i)}`);
        x.addEventListener('click', () => {
          custom[focusId].splice(i, 1);
          if (!custom[focusId].length) delete custom[focusId];
          saveCustom();
          start();
        });
        li.append(span, x);
        dom.saved.appendChild(li);
      });
    }
    function setExt(cam) {
      const href = cam ? watchUrl(cam) : srcOf(focusId).search;
      dom.extLink.href = href;
      dom.fallbackExt.href = href;
    }

    /* ---- 播放器 ---- */
    function teardown() {
      clearTimers();
      attempt++;
      soundSettled = false; inAd = false; preTime = 0; lastMove = 0;
      playing = false; everPlayed = false; bufferSince = 0; lastTime = -1; frozenSince = 0;
      if (player && player.destroy) { try { player.destroy(); } catch (e) { /* 忽略 */ } }
      player = null; frame = null;
      dom.frameWrap.innerHTML = '';
      setSlow('');
      hideLoading();
      Sound.duck(false);
      updateUnmute();
    }

    function embedSrc(cam) {
      const q = new URLSearchParams({ autoplay: '1', mute: '1', playsinline: '1', rel: '0', enablejsapi: '1' });
      if (/^https?:$/.test(location.protocol)) q.set('origin', location.origin);
      return cam.kind === 'video'
        ? `https://www.youtube.com/embed/${cam.id}?${q}`
        : `https://www.youtube.com/embed/live_stream?channel=${cam.id}&${q}`;
    }

    const NOT_OPEN = '還沒開播';
    /** 重新從頭挑鏡頭：還沒到開播時間的先跳過；全部都還沒開播就顯示說明卡 */
    function pickFirst() {
      failed = {};
      cams.forEach((cam, j) => { if (cam.opens && now() < cam.opens) failed[j] = NOT_OPEN; });
      return cams.findIndex((_, j) => !failed[j]);
    }
    function connectBest(why) {
      const i = pickFirst();
      if (i >= 0) connect(i, why);
      else { teardown(); stopRetry(); allFailed(); }
    }

    /** 開始看目前現場：決定鏡頭清單，從第一個開始連 */
    function start() {
      if (!active) return;
      teardown();
      stopRetry();
      hideCard();
      const c = cityById(focusId);
      cams = camsFor(c.id);
      failed = {};
      manual = false;
      idx = 0;
      dom.title.textContent = `${c.name} · 現場直播`;
      dom.search.href = srcOf(c.id).search;
      renderSaved();
      if (!cams.length) { renderCams(); setExt(null); showNoCam(c); return; }
      connectBest('start');
    }

    async function connect(i, why) {
      if (!active) return;
      teardown();
      stopRetry();
      hideCard();
      idx = i;
      const cam = cams[i];
      const my = attempt;
      setExt(cam);
      renderCams();
      if (navigator.onLine === false) { goOffline(); return; }
      setBadge('loading', why === 'switch' ? `換到${camName(i)}…` : '連線中…');
      showLoading(why === 'switch' || why === 'manual' ? `換到${camName(i)}…` : `正在連線到${cityById(focusId).name}…`);

      const ok = basicMode ? false : await loadApi();
      if (my !== attempt || !active) return;
      if (!ok) basicMode = true;

      frame = document.createElement('iframe');
      frame.src = embedSrc(cam);
      frame.title = `${cityById(focusId).name} 跨年現場直播（${camName(i)}）`;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      dom.frameWrap.appendChild(frame);

      if (basicMode) { connectBasic(my); return; }

      // 1. 播放器 12 秒內要準備好
      later(() => { if (my === attempt && !player) fail('timeout'); }, 12000 * F());
      try {
        const p = new window.YT.Player(frame, {
          events: {
            onReady: () => {
              if (my !== attempt) return;
              player = p;
              // 2. 準備好之後，只要播放秒數有在動（廣告也算）就耐心等；完全沒動靜 20 秒才換鏡頭
              lastMove = Date.now();
              later(() => { if (my === attempt && !everPlayed && !inAd) slowLoading(); }, 7000 * F());
              watch = setInterval(() => check(my), 2000);
              // 還沒有畫面時看得勤一點，廣告一開始就馬上收掉等待動畫
              quick = setInterval(() => {
                if (my !== attempt || !player || everPlayed || inAd) { clearInterval(quick); return; }
                if (!document.hidden) watchAd();
              }, 400);
            },
            onStateChange: (e) => { if (my === attempt) onState(e.data); },
            onError: (e) => { if (my === attempt) fail('error', e.data); }
          }
        });
      } catch (e) {
        basicMode = true;
        connectBasic(my);
      }
    }

    /** 簡易模式（YouTube 播放器介面載不到時）：只能看畫面有沒有載入 */
    function connectBasic(my) {
      let loaded = false;
      frame.addEventListener('load', () => {
        if (my !== attempt) return;
        loaded = true;
        hideLoading();
        setBadge('warn', '無法確認訊號');
        setSlow('YouTube 的播放器介面載不到，改用簡易模式：沒辦法自動偵測斷線，畫面停住或出現錯誤時請按「換鏡頭」或「YouTube 開」。');
        later(() => { if (my === attempt) setSlow(''); }, 12000);
      });
      later(() => { if (my === attempt && !loaded) fail('timeout'); }, 15000 * F());
    }

    function onState(s) {
      const YTS = window.YT && window.YT.PlayerState ? window.YT.PlayerState : { ENDED: 0, PLAYING: 1, BUFFERING: 3 };
      if (s === YTS.PLAYING) {
        if (!everPlayed) restoreSound();
        inAd = false;
        playing = true; everPlayed = true; bufferSince = 0; frozenSince = 0;
        setSlow('');
        hideLoading();
        setBadge('live', 'LIVE');
        hideCard();
        renderCams();
        updateUnmute();
      } else if (s === YTS.BUFFERING) {
        playing = false;
        if (!bufferSince) bufferSince = Date.now();
      } else if (s === YTS.ENDED) {
        fail('ended');
      } else {
        playing = false;
      }
    }

    /** 片頭廣告：狀態停在「未開始」，但播放秒數會往前走；真的沒畫面時秒數不會動 */
    function watchAd() {
      if (everPlayed || typeof player.getCurrentTime !== 'function') return false;
      const t = player.getCurrentTime() || 0;
      if (Math.abs(t - preTime) > 0.05) {
        lastMove = Date.now();
        if (!inAd && preTime > 0) {
          inAd = true;
          hideLoading();
          setBadge('loading', '廣告中…');
          setSlow('YouTube 正在播廣告，播完就會接直播；看到「略過」可以按');
        }
      }
      preTime = t;
      if (Date.now() - lastMove > 20000 * F()) { fail('slow'); return true; }
      return false;
    }

    /** 每 2 秒檢查一次：一直轉圈、或畫面時間不會動，就算卡住 */
    function check(my) {
      if (my !== attempt || !player || document.hidden) { frozenSince = 0; lastTime = -1; lastMove = Date.now(); return; }
      if (watchAd()) return;
      const now2 = Date.now();
      if (bufferSince && everPlayed) {
        const sec = (now2 - bufferSince) / 1000;
        if (sec > 4) { setSlow(`訊號卡住了，等它 ${Math.ceil(15 * F() - sec)} 秒，不行就換鏡頭…`); setBadge('warn', '訊號不穩'); }
        if (sec > 15 * F()) { fail('stall'); return; }
      }
      if (playing && typeof player.getCurrentTime === 'function') {
        const t = player.getCurrentTime();
        if (lastTime >= 0 && Math.abs(t - lastTime) < 0.05) {
          if (!frozenSince) frozenSince = now2;
          if (now2 - frozenSince > 12000 * F()) { fail('frozen'); return; }
        } else frozenSince = 0;
        lastTime = t;
      }
      if (playing && soundSettled && typeof player.isMuted === 'function') wantSound = !player.isMuted();
      updateUnmute();
    }

    const REASON = {
      timeout: '一直連不上', slow: '網路太慢，等太久還沒有畫面', stall: '畫面一直卡住', frozen: '畫面停住不動',
      ended: '這段直播結束了', error: '播不了'
    };
    function fail(reason, code) {
      if (!active) return;
      const viaChannel = cams[idx] && cams[idx].kind === 'channel';
      const why = reason === 'error' && viaChannel && code !== 153 ? '頻道還沒開播，或同時有好幾場直播'
        : (reason === 'error' && YT_ERRORS[code] ? YT_ERRORS[code] : REASON[reason]);
      if (reason === 'error' && !viaChannel && [100, 101, 150].includes(code) && cams[idx]) blocked[cams[idx].id] = true;
      teardown();
      if (navigator.onLine === false) { goOffline(); return; }
      failed[idx] = why;
      manual = false;
      // 直接開檔案時，YouTube 幾乎每個鏡頭都會拒絕，不用一個個試
      if (isFile && (code === 153 || reason === 'timeout' || reason === 'slow')) { showFileCard(why); return; }
      const next = cams.findIndex((_, j) => j > idx && !failed[j]);
      const wrap = next < 0 ? cams.findIndex((_, j) => !failed[j]) : next;
      if (wrap >= 0) {
        toast(`${camName(idx)}：${why}，自動換到${camName(wrap)}`);
        connect(wrap, 'switch');
      } else {
        allFailed();
      }
    }

    /* ---- 各種說明卡 ---- */
    function otherVenues() {
      return CITIES.filter((x) => x.id !== focusId && camsFor(x.id).length).slice(0, 3).map((x) => ({
        label: `改看${x.shortName}`, onClick: () => setFocus(x.id, { burst: false })
      }));
    }
    function showNoCam(c) {
      setBadge('standby', '沒有內建鏡頭');
      showCard({
        kicker: '這個現場還沒有內建鏡頭',
        title: c.name,
        desc: '這類跨年直播通常當晚才由電視台或主辦單位開台。先在 YouTube 找到直播，把網址貼進來，就能在這裡看，也可以一次貼好幾個當備用鏡頭。',
        actions: [
          { label: '到 YouTube 找直播 ↗', href: srcOf(c.id).search, primary: true },
          { label: '貼直播網址', onClick: openUrlBar },
          ...otherVenues()
        ]
      });
    }
    function showFileCard(why) {
      setBadge('warn', '無法內嵌');
      showCard({
        kicker: '直接開檔案時的限制',
        title: 'YouTube 不讓這個頁面直接播放',
        desc: `（${why}）用電腦直接點開 index.html 時，YouTube 常會拒絕內嵌播放。把整個資料夾放到網頁空間（例如 GitHub Pages）再打開就能在這裡看；現在可以先到 YouTube 原頁看。`,
        actions: [
          { label: '在 YouTube 開 ↗', href: dom.extLink.href, primary: true },
          { label: '還是試下一個鏡頭', onClick: () => { const n = cams.findIndex((_, j) => !failed[j]); if (n >= 0) connect(n, 'switch'); else allFailed(); } },
          { label: '回煙火夜空', onClick: () => close() }
        ]
      });
    }
    function allFailed() {
      setBadge('warn', '暫時沒有訊號');
      const lines = cams.map((cam, j) => `${camName(j)}：${failed[j] || '還沒試'}`).join('；');
      const hint = now() < targetOf(cityById(focusId)) ? srcOf(focusId).hint : '';
      const wait = nearEvent() ? 20 : 60; // 快到煙火時間時，更勤快地重試
      retryAt = Date.now() + wait * 1000;
      const paint = () => {
        const left = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
        const p = dom.card.querySelector('[data-act="retry"]');
        if (p) p.textContent = `現在再試（${left} 秒後自動再試）`;
        if (left <= 0 && !document.hidden) { stopRetry(); connectBest('retry'); }
      };
      showCard({
        kicker: '所有鏡頭暫時都連不上',
        title: cams.length > 1 ? `${cams.length} 個鏡頭都試過了` : '這個鏡頭現在沒有訊號',
        desc: `${hint ? hint + '。' : ''}${lines}。可能是直播還沒開始、已經結束，或網路不穩。倒數和天台煙火照常進行。`,
        actions: [
          { id: 'retry', label: '現在再試', primary: true, onClick: () => { stopRetry(); connectBest('retry'); } },
          { label: '到 YouTube 找直播 ↗', href: srcOf(focusId).search },
          { label: '貼直播網址', onClick: openUrlBar },
          { label: '回煙火夜空', onClick: () => close() }
        ]
      });
      renderCams();
      retryIv = setInterval(paint, 1000);
      paint();
    }
    function stopRetry() { clearInterval(retryIv); retryIv = 0; retryAt = 0; }

    function goOffline() {
      teardown();
      stopRetry();
      waitingOnline = true;
      setBadge('offline', '網路斷線');
      showCard({
        kicker: '網路斷線了',
        title: '先別擔心，倒數照常進行',
        desc: `網路一恢復，我會自動重新連上直播。這段時間可以先看天台煙火。`,
        actions: [{ label: '回煙火夜空', primary: true, onClick: () => close() }]
      });
    }

    /* ---- 直播聲音：預設靜音自動播放（瀏覽器才不會擋），要聲音按一下 ---- */
    function updateUnmute() {
      const can = !!(player && typeof player.isMuted === 'function' && playing);
      const muted = can && player.isMuted();
      dom.unmute.hidden = !muted;
      Sound.duck(can && !muted);
    }

    function openUrlBar() {
      dom.urlBar.hidden = false;
      dom.urlToggle.setAttribute('aria-expanded', 'true');
      dom.urlInput.focus();
    }

    /* ---- 開關 ---- */
    /* 全螢幕：放大的是「我們的播放框」，不是 YouTube 影片本身。
       好處：播廣告時也能按、自動換鏡頭時不會跳出全螢幕、倒數和開聲音按鈕也都還在。
       iPhone 不支援這個功能，就改成把播放框鋪滿整個畫面。 */
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    const isFull = () => fsEl() === dom.viewport || document.body.classList.contains('live-full');
    function paintFull() {
      const on = isFull();
      dom.fullBtn.setAttribute('aria-pressed', String(on));
      dom.fsBar.hidden = !on;
      dom.fsUnmute.hidden = dom.unmute.hidden;
    }
    async function setFull(on) {
      if (on === isFull()) return;
      if (!on) {
        document.body.classList.remove('live-full');
        const out = document.exitFullscreen || document.webkitExitFullscreen;
        if (fsEl() && out) { try { await out.call(document); } catch (e) { /* 已經離開了 */ } }
        paintFull();
        if (active) dom.fullBtn.focus({ preventScroll: true });
        return;
      }
      const go = dom.viewport.requestFullscreen || dom.viewport.webkitRequestFullscreen;
      let ok = false;
      if (go) { try { await go.call(dom.viewport); ok = true; } catch (e) { /* 改用鋪滿畫面 */ } }
      if (!ok) document.body.classList.add('live-full');
      paintFull();
      dom.fsExit.focus({ preventScroll: true });
    }

    function open() {
      if (navigator.onLine === false) {
        toast('目前沒有網路，先留在天台煙火夜空陪你倒數！');
        dom.fallbackMsg.textContent = '網路斷線中，網路回來後點「重新連線」就能看直播。';
        dom.fallbackBar.hidden = false;
        return;
      }
      active = true;
      dom.fallbackBar.hidden = true;
      els.hero.classList.add('live-mode');
      dom.stage.hidden = false;
      dom.toggleBtn.setAttribute('aria-pressed', 'true');
      dom.toggleBtn.querySelector('.btn-label').textContent = '回到煙火夜空';
      dom.closeBtn.focus({ preventScroll: true });
      start();
      if (window.innerWidth < 980) dom.stage.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
    }
    function close() {
      setFull(false);
      active = false;
      waitingOnline = false;
      teardown();
      stopRetry();
      hideCard();
      dom.cd.hidden = true;
      els.hero.classList.remove('live-mode');
      dom.stage.hidden = true;
      dom.urlBar.hidden = true;
      dom.urlToggle.setAttribute('aria-expanded', 'false');
      dom.toggleBtn.setAttribute('aria-pressed', 'false');
      dom.toggleBtn.querySelector('.btn-label').textContent = '看現場直播';
      dom.toggleBtn.focus({ preventScroll: true });
    }

    /** 換鏡頭後把聲音接回來。瀏覽器不准自動出聲時，退回靜音繼續播，不讓畫面停住 */
    function restoreSound() {
      const my = attempt;
      if (wantSound && player) { try { player.unMute(); player.setVolume(100); } catch (e) { /* 忽略 */ } }
      later(() => {
        if (my !== attempt || !player) return;
        if (wantSound && !playing && !bufferSince) {
          try { player.mute(); player.playVideo(); } catch (e) { /* 忽略 */ }
        }
        later(() => { if (my === attempt) soundSettled = true; }, 1000);
        updateUnmute();
      }, 1500);
    }

    /** 這個現場的重要時刻：跨年午夜，以及不在午夜的煙火（淡水） */
    function eventsOf(c) { return c.fireworks ? [c.fireworks.start, targetOf(c)] : [targetOf(c)]; }
    function nearEvent() {
      const t = now();
      return eventsOf(cityById(focusId)).some((e) => t > e - 10 * 60000 && t < e + 5 * 60000);
    }
    /** 正在看備用鏡頭時，煙火前 30、8 分鐘，以及主鏡頭開播時，自動回頭找主鏡頭 */
    function recheckMain() {
      if (basicMode || manual || navigator.onLine === false) return;
      const onBackup = playing && idx > 0;
      if (!onBackup && !retryIv) return;
      const t = now();
      const marks = [];
      eventsOf(cityById(focusId)).forEach((e) => RECHECK_MIN.forEach((m) => marks.push(e - m * 60000)));
      // 前面的鏡頭開播後 20 秒、2 分鐘各找一次（開播常常會晚一點點）
      cams.forEach((cam, j) => { if (cam.opens && (j < idx || retryIv)) marks.push(cam.opens + 20000, cam.opens + 120000); });
      const due = marks.filter((x) => t >= x && t - x < 60000 && !rechecked[`${focusId}|${x}`]);
      if (!due.length) return;
      due.forEach((x) => { rechecked[`${focusId}|${x}`] = true; });
      const keep = failed;
      pickFirst();
      if (onBackup) {
        const i = cams.findIndex((cam, j) => !failed[j] && !blocked[cam.id]);
        if (i < 0 || i >= idx) { failed = keep; return; } // 現在看的就是最好的，不打斷
        connect(i, 'recheck');
      } else connectBest('recheck');
    }

    /** 每秒由 render() 呼叫：直播時在畫面角落顯示倒數，不用大畫面蓋住直播 */
    function tick(diff) {
      if (!active) return;
      recheckMain();
      if (diff > 0 && diff <= 60000) {
        const s = Math.ceil(diff / 1000);
        dom.cd.hidden = false;
        dom.cd.classList.toggle('big', s <= 10);
        dom.cd.textContent = s <= 10 ? String(s) : `00:${pad(s)}`;
      } else if (diff <= 0 && diff > -8000) {
        dom.cd.hidden = false;
        dom.cd.classList.add('big');
        dom.cd.textContent = '2027';
      } else if (!dom.cd.hidden) {
        dom.cd.hidden = true;
      }
    }

    function init() {
      dom = {
        toggleBtn: $('#liveToggleBtn'), stage: $('#liveStage'), title: $('#liveTitle'), badge: $('#liveBadge'),
        frameWrap: $('#liveFrameWrap'), slow: $('#liveSlow'), loading: $('#liveLoading'), loadingText: $('#liveLoadingText'), cd: $('#liveCd'),
        card: $('#liveCard'), cardKicker: $('#liveCardKicker'), cardTitle: $('#liveCardTitle'),
        cardDesc: $('#liveCardDesc'), cardActions: $('#liveCardActions'),
        cams: $('#liveCams'), nextBtn: $('#liveNextBtn'), unmute: $('#liveUnmuteBtn'),
        urlToggle: $('#liveUrlToggle'), urlBar: $('#liveUrlBar'), urlForm: $('#liveUrlForm'),
        viewport: $('#liveViewport'), fullBtn: $('#liveFullBtn'), fsBar: $('#liveFsBar'), fsExit: $('#liveFsExit'), fsUnmute: $('#liveFsUnmute'),
        urlInput: $('#liveUrlInput'), urlMsg: $('#liveUrlMsg'), saved: $('#liveSaved'),
        extLink: $('#liveExtLink'), search: $('#liveSearchLink'), closeBtn: $('#liveCloseBtn'),
        fallbackBar: $('#liveFallbackBar'), fallbackMsg: $('#liveFallbackMsg'),
        fallbackRetry: $('#liveFallbackRetry'), fallbackExt: $('#liveFallbackExt'), fallbackDismiss: $('#liveFallbackDismiss')
      };
      if (Object.values(dom).some((x) => !x)) return;
      loadSaved();
      dom.fallbackExt.href = srcOf(focusId).search;

      dom.toggleBtn.addEventListener('click', () => (active ? close() : open()));
      dom.closeBtn.addEventListener('click', () => close());
      dom.fullBtn.addEventListener('click', () => setFull(!isFull()));
      dom.fsExit.addEventListener('click', () => setFull(false));
      dom.fsUnmute.addEventListener('click', () => dom.unmute.click());
      ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, paintFull));
      new MutationObserver(paintFull).observe(dom.unmute, { attributes: true, attributeFilter: ['hidden'] });
      document.addEventListener('keydown', (e) => { // 要比其他 Esc 功能先處理
        if (e.key === 'Escape' && document.body.classList.contains('live-full')) { e.stopPropagation(); setFull(false); }
      }, true);
      dom.nextBtn.addEventListener('click', () => {
        if (cams.length < 2) return;
        pickFirst();
        let n = (idx + 1) % cams.length;
        while (failed[n] && n !== idx) n = (n + 1) % cams.length;
        delete failed[n];
        manual = true;
        connect(n, 'switch');
      });
      dom.unmute.addEventListener('click', () => {
        if (!player) return;
        wantSound = true;
        try { player.unMute(); player.setVolume(100); } catch (e) { /* 忽略 */ }
        setTimeout(updateUnmute, 300);
      });
      dom.urlToggle.addEventListener('click', () => {
        const show = dom.urlBar.hidden;
        dom.urlBar.hidden = !show;
        dom.urlToggle.setAttribute('aria-expanded', String(show));
        if (show) dom.urlInput.focus();
      });
      dom.urlForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const parts = dom.urlInput.value.split(/[\s,，、]+/).filter(Boolean);
        const list = custom[focusId] ? custom[focusId].slice() : [];
        let added = 0, bad = 0, handle = false;
        parts.forEach((p) => {
          const v = parseYouTube(p);
          if (!v) { bad++; if (/youtube\.com\/@/.test(p)) handle = true; return; }
          if (list.some((x) => x.kind === v.kind && x.id === v.id)) return;
          if (list.length >= MAX_USER_CAMS) return;
          list.push(v); added++;
        });
        if (!added) {
          dom.urlMsg.textContent = handle
            ? '「@帳號」網址沒辦法直接播，請點進那場直播，複製影片網址（youtube.com/watch?v=… 或 youtu.be/…）再貼。'
            : (bad ? '看不懂這個網址，請貼 YouTube 影片網址（youtube.com/watch?v=… 或 youtu.be/…）。' : `這些鏡頭已經在清單裡了（最多 ${MAX_USER_CAMS} 個）。`);
          dom.urlMsg.classList.add('is-error');
          return;
        }
        custom[focusId] = list;
        saveCustom();
        dom.urlInput.value = '';
        dom.urlMsg.classList.remove('is-error');
        dom.urlMsg.textContent = `已加入 ${added} 個鏡頭` + (bad ? `，有 ${bad} 個看不懂的已略過` : '') + '。';
        toast('已加入直播網址，正在連線！');
        start();
      });

      dom.fallbackRetry.addEventListener('click', () => open());
      dom.fallbackDismiss.addEventListener('click', () => { dom.fallbackBar.hidden = true; });

      window.addEventListener('offline', () => {
        if (active) goOffline();
        else toast('網路斷線了，天台煙火與倒數照常運作。');
      });
      window.addEventListener('online', () => {
        if (api === 'failed') { api = 'idle'; basicMode = false; }
        if (active && waitingOnline) {
          waitingOnline = false;
          toast('網路回來了，正在重新連上直播…');
          setTimeout(() => { if (active && cams.length) connectBest('retry'); }, 1500);
        } else if (!dom.fallbackBar.hidden) {
          dom.fallbackMsg.textContent = '網路恢復了，點「重新連線」就能看直播。';
        } else toast('網路恢復了。');
      });
      // 切回這個分頁時，重新開始計算卡住時間，避免誤判
      document.addEventListener('visibilitychange', () => { frozenSince = 0; lastTime = -1; if (bufferSince) bufferSince = Date.now(); });
    }

    function onCityChange() {
      if (active) start();
      else if (dom.fallbackExt) dom.fallbackExt.href = srcOf(focusId).search;
    }

    return {
      init, open, close, onCityChange, tick,
      get active() { return active; },
      get playing() { return active && playing; },
      _parse: parseYouTube
    };
  })();

  /* ---------------------------------------------------------
     13. 鍵盤、可見度與啟動
     --------------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (Wish.isOpen) Wish.closeModal();
    else if (Show.active || !Show.ov.hidden) Show.close();
    else if (Clean.on) Clean.leave();
  });

  /** 跨年前 15 分鐘、看直播、看煙火秀時，讓手機螢幕不要自動變暗鎖住（瀏覽器支援才會做） */
  const Awake = (() => {
    let lock = null, want = false;
    async function sync() {
      if (!('wakeLock' in navigator)) return;
      if (want && !lock && !document.hidden) {
        try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) { lock = null; }
      } else if (!want && lock) { try { await lock.release(); } catch (e) { /* 忽略 */ } lock = null; }
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
    return { set(on) { if (on !== want) { want = on; sync(); } else if (on && !lock) sync(); } };
  })();

  /** 捲到看不見的區塊就暫停它的動畫，省電也讓煙火更順 */
  function pauseOffscreen() {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((list) => list.forEach((en) => en.target.classList.toggle('offscreen', !en.isIntersecting)), { rootMargin: '80px' });
    ['#hero', '#worldMap', '#lanterns', '.terrace-dock'].forEach((sel) => { const el = $(sel); if (el) io.observe(el); });
  }

  function scheduleTick() {
    render();
    const ms = 1000 - (now() % 1000);
    setTimeout(scheduleTick, ms + 8);
  }

  function init() {
    buildStars();
    buildTabs();
    buildBoard();
    buildMap();
    const t = now();
    CITIES.forEach((c) => { passed[c.id] = targetOf(c) <= t; });

    if (simShift) {
      els.simBadge.hidden = false;
      els.simBadge.textContent = `模擬時間模式：${new Date(t).toISOString().replace('T', ' ').slice(0, 19)} UTC 起算`;
    }

    const fromHash = (location.hash || '').slice(1);
    // 一律先看台北 101；只有網址指定了現場（例如 #sydney）才會先看那一個
    const initial = CITIES.some((c) => c.id === fromHash) ? fromHash : 'taipei';
    setFocus(initial);
    Wish.init();
    LiveTheater.init();
    pauseOffscreen();
    scheduleTick();

    window.addEventListener('hashchange', () => {
      const id = location.hash.slice(1);
      if (CITIES.some((c) => c.id === id) && id !== focusId) setFocus(id, { burst: true });
    });

    // 開場小煙火
    if (!REDUCED) setTimeout(() => { Fx.randomLaunch({ size: 0.9, quiet: 0.4 }); }, 700);
  }

  // 給自動化測試用的唯讀入口
  window.__NY2027__ = { parse: parseYouTube, CITIES, targetOf, splitCeil, splitFloor, midnightLon, localParts, get focus() { return focusId; }, setFocus, Show, Fx, Sound, Scene, Clean };

  init();
})();
