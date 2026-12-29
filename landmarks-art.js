/* ==========================================================================
   NY 2027 Firework — 5 Architectural Visual Editions (landmarks-art.js)
   Non-destructive visual upgrade for #skyline across all 8 cities.
   Supports 5 distinct art styles via body[data-art-style]:
     v1: noir-gold      (奢華建築金線・黑金劇院)
     v2: anime-cinema   (新海誠系・立體光影動畫夜景)
     v3: papercut       (立體紙雕光箱・多層剪紙劇院)
     v4: cyber-blueprint(賽博霓虹・全息藍圖夜景)
     v5: ukiyoe-gold    (現代浮世繪・金箔和風夜色)
   ========================================================================== */
(() => {
  'use strict';

  const STYLE = document.body.dataset.artStyle || 'noir-gold';

  const PALETTES = {
    'noir-gold': {
      haze1: 'rgba(246, 200, 114, 0.22)',
      haze2: 'rgba(212, 160, 74, 0.05)',
      far: '#14111c',
      mid: '#0d0b14',
      main: '#12101a',
      mainLit: '#252031',
      mainShade: '#08070d',
      edge: '#f5d284',
      edgeSub: 'rgba(245, 210, 132, 0.45)',
      win: '#ffe3a3',
      winAlt: '#fff5d9',
      accent: '#f7cf78',
      accent2: '#7ce8d0',
      waterTop: '#161326',
      waterBot: '#05040a',
      strokeW: 0.9,
      glowStd: 3.2
    },
    'anime-cinema': {
      haze1: 'rgba(255, 168, 128, 0.34)',
      haze2: 'rgba(116, 152, 245, 0.14)',
      far: '#2a2654',
      mid: '#1b1b42',
      main: '#161b3d',
      mainLit: '#384685',
      mainShade: '#0c1029',
      edge: '#b8dcff',
      edgeSub: 'rgba(255, 202, 168, 0.58)',
      win: '#ffdf9e',
      winAlt: '#9ee7ff',
      accent: '#ffbe8a',
      accent2: '#89e2ff',
      waterTop: '#1c295c',
      waterBot: '#080d22',
      strokeW: 0.85,
      glowStd: 4.5
    },
    'papercut': {
      haze1: 'rgba(255, 188, 102, 0.42)',
      haze2: 'rgba(255, 126, 84, 0.16)',
      far: '#3c2e54',
      mid: '#281e3d',
      main: '#191329',
      mainLit: '#241b3a',
      mainShade: '#110c1c',
      edge: '#ffd996',
      edgeSub: 'rgba(255, 214, 148, 0.55)',
      win: '#ffdf94',
      winAlt: '#ffb36b',
      accent: '#ffd37c',
      accent2: '#ff9670',
      waterTop: '#241a38',
      waterBot: '#0d0917',
      strokeW: 1.1,
      glowStd: 3.6
    },
    'cyber-blueprint': {
      haze1: 'rgba(42, 232, 255, 0.2)',
      haze2: 'rgba(255, 58, 168, 0.1)',
      far: '#071426',
      mid: '#061121',
      main: 'rgba(7, 24, 46, 0.88)',
      mainLit: 'rgba(18, 58, 98, 0.88)',
      mainShade: 'rgba(4, 12, 24, 0.94)',
      edge: '#46f0ff',
      edgeSub: 'rgba(255, 72, 180, 0.72)',
      win: '#5ef2ff',
      winAlt: '#ff66c4',
      accent: '#46f0ff',
      accent2: '#ff52b8',
      waterTop: '#071e38',
      waterBot: '#020914',
      strokeW: 1.05,
      glowStd: 3.8
    },
    'ukiyoe-gold': {
      haze1: 'rgba(242, 198, 109, 0.3)',
      haze2: 'rgba(196, 78, 62, 0.12)',
      far: '#25344f',
      mid: '#18263d',
      main: '#122036',
      mainLit: '#264459',
      mainShade: '#0b1524',
      edge: '#e8c472',
      edgeSub: 'rgba(218, 86, 68, 0.72)',
      win: '#f6d580',
      winAlt: '#e86852',
      accent: '#ebd083',
      accent2: '#d95344',
      waterTop: '#16324f',
      waterBot: '#0a1626',
      strokeW: 1.35,
      glowStd: 2.2
    }
  };

  const META = {
    taipei:      { code: 'TPE · 25.03°N 121.56°E', elev: '508 M', tag: 'TAIPEI 101' },
    kaohsiung:   { code: 'KHH · 22.73°N 120.41°E', elev: '215 M', tag: 'E-DA WORLD' },
    tamsui:      { code: 'TPE · 25.17°N 121.42°E', elev: '200 M', tag: 'DANJIANG BRIDGE' },
    newyork:     { code: 'NYC · 40.76°N 73.99°W',  elev: '443 M', tag: 'TIMES SQUARE' },
    kawaguchiko: { code: 'YMN · 35.51°N 138.76°E', elev: '3776 M', tag: 'MT. FUJI' },
    dubai:       { code: 'DXB · 25.20°N 55.27°E',  elev: '828 M', tag: 'BURJ KHALIFA' },
    london:      { code: 'LON · 51.50°N 0.12°W',   elev: '135 M', tag: 'WESTMINSTER' },
    sydney:      { code: 'SYD · 33.86°S 151.21°E', elev: '134 M', tag: 'SYDNEY HARBOUR' }
  };

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* -----------------------------------------------------------------------
     Shared SVG Defs & Style Overlays
     ----------------------------------------------------------------------- */
  function buildDefs(P, id) {
    const isPaper = STYLE === 'papercut';
    const isCyber = STYLE === 'cyber-blueprint';
    return `
      <defs>
        <radialGradient id="artHaze_${id}" cx="74%" cy="88%" r="58%">
          <stop offset="0%" stop-color="${P.haze1}"/>
          <stop offset="52%" stop-color="${P.haze2}"/>
          <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
        </radialGradient>
        <linearGradient id="artMain_${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${P.mainLit}"/>
          <stop offset="48%" stop-color="${P.main}"/>
          <stop offset="100%" stop-color="${P.mainShade}"/>
        </linearGradient>
        <linearGradient id="artMainV_${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${P.mainLit}"/>
          <stop offset="58%" stop-color="${P.main}"/>
          <stop offset="100%" stop-color="${P.mainShade}"/>
        </linearGradient>
        <linearGradient id="artGold_${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff4cc"/>
          <stop offset="45%" stop-color="${P.edge}"/>
          <stop offset="100%" stop-color="${P.accent2}"/>
        </linearGradient>
        <linearGradient id="artWater_${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${P.waterTop}" stop-opacity="0.94"/>
          <stop offset="100%" stop-color="${P.waterBot}" stop-opacity="0.99"/>
        </linearGradient>
        <linearGradient id="artBeam_${id}" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="${P.edge}" stop-opacity="0.28"/>
          <stop offset="55%" stop-color="${P.edge}" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="${P.edge}" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="artMist_${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${P.haze1}" stop-opacity="0"/>
          <stop offset="55%" stop-color="${P.haze1}" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="${P.waterBot}" stop-opacity="0"/>
        </linearGradient>
        <filter id="artGlow_${id}" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="${P.glowStd}" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        ${isPaper ? `
        <filter id="paperDepth_${id}" x="-8%" y="-12%" width="116%" height="126%">
          <feDropShadow dx="0" dy="-5" stdDeviation="6" flood-color="#ffba6b" flood-opacity="0.22"/>
          <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#05030a" flood-opacity="0.72"/>
        </filter>
        <filter id="paperFront_${id}" x="-8%" y="-12%" width="116%" height="126%">
          <feDropShadow dx="0" dy="-3" stdDeviation="4" flood-color="#ffd58c" flood-opacity="0.28"/>
          <feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000000" flood-opacity="0.82"/>
        </filter>` : ''}
        ${isCyber ? `
        <pattern id="cyberGrid_${id}" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(70,240,255,0.09)" stroke-width="0.7"/>
        </pattern>` : ''}
      </defs>`;
  }

  function buildStyleBackdrop(P, id, r) {
    let s = `<rect x="0" y="0" width="1200" height="400" fill="url(#artHaze_${id})"/>`;
    if (STYLE === 'cyber-blueprint') {
      const m = META[id] || META.taipei;
      s += `<rect x="0" y="0" width="1200" height="400" fill="url(#cyberGrid_${id})"/>`;
      // Elevation ticks on right edge
      s += `<g opacity="0.58" font-family="ui-monospace, Consolas, monospace" font-size="9" fill="${P.edge}">`;
      for (let y = 40; y <= 360; y += 40) {
        s += `<line x1="1172" y1="${y}" x2="1192" y2="${y}" stroke="${P.edge}" stroke-width="0.8"/>`;
        s += `<line x1="580" y1="${y}" x2="1172" y2="${y}" stroke="${P.edge}" stroke-width="0.4" stroke-dasharray="3 9" opacity="0.35"/>`;
      }
      s += `<text x="1164" y="34" text-anchor="end" letter-spacing="1.6">${m.tag} // ELEV ${m.elev}</text>`;
      s += `<text x="1164" y="48" text-anchor="end" opacity="0.7" font-size="8">${m.code}</text>`;
      s += `</g>`;
      // Subtle animated scanline
      s += `<rect class="art-scanline" x="520" y="0" width="680" height="2" fill="${P.edge}" opacity="0.38"/>`;
    } else if (STYLE === 'anime-cinema') {
      // Soft glowing horizon twilight clouds
      s += `<g opacity="0.32">
        <path d="M440,252 Q520,218 615,236 Q690,198 785,222 Q865,192 960,218 Q1050,194 1140,228 L1200,260 L440,260 Z" fill="#ffd2b8"/>
        <path d="M520,278 Q640,248 760,266 Q880,236 1010,260 Q1110,240 1200,268 L1200,294 L520,294 Z" fill="#a8c9ff" opacity="0.6"/>
      </g>`;
      // Floating luminous embers / dust motes
      for (let i = 0; i < 20; i++) {
        const ex = (520 + r() * 650).toFixed(1);
        const ey = (60 + r() * 260).toFixed(1);
        const er = (1 + r() * 1.8).toFixed(1);
        s += `<circle class="art-ember" style="animation-delay:${(r() * 4).toFixed(2)}s" cx="${ex}" cy="${ey}" r="${er}" fill="${i % 2 ? P.accent : '#fff7e8'}" opacity="0.68"/>`;
      }
    } else if (STYLE === 'papercut') {
      // Warm backlit layered paper clouds
      s += `<g filter="url(#paperDepth_${id})">
        <path d="M460,130 Q510,98 568,116 Q618,86 680,108 Q740,92 790,124 L790,138 L460,138 Z" fill="#4d3b66" opacity="0.62"/>
        <path d="M920,102 Q975,74 1032,90 Q1086,62 1145,86 Q1180,76 1200,92 L1200,112 L920,112 Z" fill="#4d3b66" opacity="0.58"/>
      </g>`;
    } else if (STYLE === 'ukiyoe-gold') {
      // Giant gold-leaf moon halo + traditional Suyari-gasumi gold clouds
      s += `<circle cx="1055" cy="96" r="54" fill="rgba(235, 208, 131, 0.16)" stroke="${P.edge}" stroke-width="0.9" stroke-dasharray="2 4"/>`;
      s += `<circle cx="1055" cy="96" r="36" fill="rgba(246, 224, 152, 0.28)"/>`;
      s += `<g opacity="0.34" fill="${P.edge}">
        <path d="M510,128 H670 C684,128 684,114 670,114 H610 C598,114 598,102 612,102 H725 C738,102 738,90 725,90 H560 C546,90 546,102 558,102 H584 C594,102 594,114 580,114 H510 C496,114 496,128 510,128 Z"/>
        <path d="M960,152 H1160 C1174,152 1174,138 1160,138 H1080 C1066,138 1066,126 1080,126 H1190 V116 H1030 C1018,116 1018,128 1030,128 H1054 C1066,128 1066,138 1054,138 H960 C946,138 946,152 960,152 Z"/>
      </g>`;
    } else if (STYLE === 'noir-gold') {
      // Subtle Art Deco radial sunburst behind main landmark
      s += `<g opacity="0.14" stroke="${P.edge}" stroke-width="0.7">`;
      for (let i = 0; i < 13; i++) {
        const ang = (-165 + i * 12.5) * Math.PI / 180;
        const x2 = (900 + Math.cos(ang) * 420).toFixed(1);
        const y2 = (390 + Math.sin(ang) * 420).toFixed(1);
        s += `<line x1="900" y1="390" x2="${x2}" y2="${y2}"/>`;
      }
      s += `</g>`;
    }
    return s;
  }

  function buildForegroundFrame(P, id) {
    if (STYLE === 'papercut') {
      // Delicate rooftop balcony railing silhouette framing bottom edge
      let s = `<g filter="url(#paperFront_${id})" opacity="0.9">`;
      s += `<rect x="0" y="393" width="1200" height="7" fill="#090611"/>`;
      s += `<line x1="0" y1="382" x2="1200" y2="382" stroke="#120c1f" stroke-width="2.5"/>`;
      for (let x = 24; x < 1200; x += 48) {
        s += `<line x1="${x}" y1="382" x2="${x}" y2="395" stroke="#120c1f" stroke-width="1.6"/>`;
      }
      s += `</g>`;
      return s;
    }
    if (STYLE === 'ukiyoe-gold') {
      // Traditional fine gold-and-vermilion bottom framing border
      return `<rect x="0" y="394" width="1200" height="6" fill="#0b1524"/>
              <line x1="0" y1="394" x2="1200" y2="394" stroke="${P.edge}" stroke-width="1.2" opacity="0.7"/>`;
    }
    return '';
  }

  /* -----------------------------------------------------------------------
     Architectural Cityscape Helper (3D-shaded, varied roofs, lit windows)
     ----------------------------------------------------------------------- */
  function richBuildings(r, P, opts) {
    const {
      from = 0, to = 1200, ground = 400,
      minH = 40, maxH = 150, minW = 24, maxW = 66,
      fill = P.far, litFill = null, edge = false, winP = 0.22,
      avoidFrom = -1, avoidTo = -1
    } = opts;
    let out = '';
    let x = from;
    while (x < to) {
      const w = Math.round(minW + r() * (maxW - minW));
      if (avoidFrom >= 0 && x + w > avoidFrom && x < avoidTo) {
        x = avoidTo + 4;
        continue;
      }
      const h = Math.round(minH + r() * (maxH - minH));
      const y = ground - h;
      const roofType = r();

      // Main mass
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
      // Lit 3D side facet
      if (litFill && w > 22) {
        const sideW = Math.max(5, Math.round(w * 0.26));
        out += `<rect x="${x}" y="${y}" width="${sideW}" height="${h}" fill="${litFill}" opacity="0.55"/>`;
      }
      // Varied architectural rooflines
      if (roofType < 0.22) {
        // Stepped Art Deco setback
        const sw = Math.round(w * 0.56);
        const sx = x + Math.round((w - sw) / 2);
        out += `<rect x="${sx}" y="${y - 11}" width="${sw}" height="11" fill="${fill}"/>`;
        if (r() < 0.55) {
          out += `<line x1="${x + w / 2}" y1="${y - 11}" x2="${x + w / 2}" y2="${y - 28}" stroke="${edge ? P.edge : fill}" stroke-width="1.2" opacity="0.8"/>`;
          out += `<circle cx="${x + w / 2}" cy="${y - 28}" r="1.4" fill="#ff6b6b" class="art-beacon"/>`;
        }
      } else if (roofType < 0.38) {
        // Slanted modernist crown
        out += `<polygon points="${x},${y} ${x + w},${y - 12} ${x + w},${y}" fill="${fill}"/>`;
      } else if (roofType < 0.54) {
        // Rooftop penthouse + twin antennas
        out += `<rect x="${x + 5}" y="${y - 6}" width="${Math.max(8, w - 10)}" height="6" fill="${fill}"/>`;
      }

      if (edge) {
        out += `<path d="M${x},${ground} L${x},${y} L${x + w},${y}" fill="none" stroke="${P.edgeSub}" stroke-width="0.65"/>`;
      }

      // Window grid (either horizontal office strips or warm scattered panes)
      const stripMode = r() < 0.35;
      if (stripMode) {
        for (let wy = y + 8; wy < ground - 8; wy += 9) {
          if (r() < winP * 1.6) {
            const op = (0.16 + r() * 0.42).toFixed(2);
            const col = r() < 0.25 ? P.winAlt : P.win;
            out += `<rect x="${x + 4}" y="${wy}" width="${w - 8}" height="1.8" fill="${col}" opacity="${op}"/>`;
          }
        }
      } else {
        for (let wy = y + 7; wy < ground - 8; wy += 10) {
          for (let wx = x + 4; wx < x + w - 5; wx += 7) {
            if (r() < winP) {
              const op = (0.24 + r() * 0.62).toFixed(2);
              const col = r() < 0.2 ? P.winAlt : P.win;
              const blink = r() < 0.06 ? ' class="win blink"' : '';
              out += `<rect${blink} x="${wx}" y="${wy}" width="3.2" height="4.4" fill="${col}" opacity="${op}"/>`;
            }
          }
        }
      }

      x += w + Math.round(r() * 5);
    }
    return out;
  }

  function waterRipples(r, P, y0, y1, n, focusX) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const nearFocus = focusX && r() < 0.55;
      const rx = nearFocus
        ? Math.round(focusX + (r() - 0.5) * 260)
        : Math.round(r() * 1140);
      const ry = Math.round(y0 + r() * (y1 - y0));
      const rw = Math.round(18 + r() * 76);
      const col = i % 3 === 0 ? P.accent2 : P.accent;
      s += `<rect class="shimmer" style="animation-delay:${(r() * 3.2).toFixed(2)}s" x="${rx}" y="${ry}" width="${rw}" height="1.5" rx="0.7" fill="${col}" opacity="${(0.22 + r() * 0.35).toFixed(2)}"/>`;
    }
    return s;
  }

  function ukiyoeWaves(P, yBase) {
    if (STYLE !== 'ukiyoe-gold') return '';
    let s = `<g opacity="0.28" stroke="${P.edge}" stroke-width="0.9" fill="none">`;
    for (let row = 0; row < 2; row++) {
      const y = yBase + 14 + row * 18;
      const off = row * 22;
      for (let x = -20 + off; x < 1220; x += 44) {
        s += `<path d="M${x},${y} Q${x + 22},${y - 12} ${x + 44},${y}"/>`;
        s += `<path d="M${x + 6},${y + 3} Q${x + 22},${y - 6} ${x + 38},${y + 3}" opacity="0.6"/>`;
      }
    }
    s += `</g>`;
    return s;
  }

  /* -----------------------------------------------------------------------
     ALL 8 ULTRA-DETAILED ARCHITECTURAL LANDMARKS (viewBox 1200 x 400)
     ----------------------------------------------------------------------- */
  const LANDMARKS = {
    /* ==================== 1. TAIPEI 101 ==================== */
    taipei(r, P) {
      const id = 'taipei';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      const paperM = STYLE === 'papercut' ? ` filter="url(#paperDepth_${id})"` : '';
      let s = '';

      // Distant Elephant Mountain / Yangmingshan ridge
      s += `<path d="M0,340 Q180,290 380,318 Q560,278 760,308 Q980,272 1200,312 L1200,400 L0,400 Z" fill="${P.far}" opacity="0.62"/>`;

      // Far skyline
      s += `<g${paperM}>`;
      s += richBuildings(r, P, { from: 0, to: 1200, ground: 400, minH: 55, maxH: 155, fill: P.far, winP: 0.14, avoidFrom: 825, avoidTo: 975 });
      s += `</g>`;

      // Xinyi District signature neighbor towers (Nanshan Plaza slanted spire + Breeze Nanshan)
      s += `<g opacity="0.92">`;
      // Taipei Nanshan Plaza (left of 101, iconic angled praying-hands silhouette)
      s += `<polygon points="722,400 726,214 756,178 776,196 782,400" fill="${P.mid}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
      s += `<polygon points="726,214 756,178 756,400 722,400" fill="${P.mainLit}" opacity="0.38"/>`;
      for (let y = 210; y < 392; y += 11) {
        s += `<line x1="730" y1="${y}" x2="776" y2="${y}" stroke="${P.win}" stroke-width="1.2" opacity="0.24"/>`;
      }
      // Cathay Landmark / Breeze tower (right of 101)
      s += `<polygon points="1012,400 1018,224 1062,212 1068,400" fill="${P.mid}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
      for (let y = 232; y < 392; y += 10) {
        s += `<line x1="1024" y1="${y}" x2="1062" y2="${y}" stroke="${P.winAlt}" stroke-width="1.2" opacity="0.22"/>`;
      }
      s += `</g>`;

      // Midground foreground buildings
      s += richBuildings(r, P, { from: 0, to: 710, ground: 400, minH: 26, maxH: 92, fill: P.mid, litFill: P.mainLit, edge: true, winP: 0.22 });
      s += richBuildings(r, P, { from: 1076, to: 1200, ground: 400, minH: 30, maxH: 105, fill: P.mid, litFill: P.mainLit, edge: true, winP: 0.24 });

      // Volumetric searchlight beams behind 101
      const cx = 900;
      s += `<polygon class="beam" points="${cx - 56},400 ${cx - 210},22 ${cx - 165},22" fill="url(#artBeam_${id})"/>`;
      s += `<polygon class="beam" style="animation-delay:-3s" points="${cx + 56},400 ${cx + 165},22 ${cx + 210},22" fill="url(#artBeam_${id})"/>`;

      // === HERO LANDMARK: TAIPEI 101 ===
      s += `<g${paperG}>`;
      // Podium & stepped base
      s += `<path d="M${cx - 64},400 L${cx - 64},354 L${cx - 48},344 L${cx + 48},344 L${cx + 64},354 L${cx + 64},400 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Base colonnade arches
      for (let bx = cx - 50; bx <= cx + 44; bx += 14) {
        s += `<rect x="${bx}" y="362" width="6" height="24" rx="3" fill="${P.win}" opacity="0.32"/>`;
      }
      // Trapezoid pedestal (floors 1-26)
      s += `<path d="M${cx - 46},344 L${cx - 28},276 L${cx + 28},276 L${cx + 46},344 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // 3D left highlight face on pedestal
      s += `<path d="M${cx - 46},344 L${cx - 28},276 L${cx - 10},276 L${cx - 16},344 Z" fill="${P.mainLit}" opacity="0.45"/>`;
      // Fine vertical glass mullions on pedestal
      for (let i = -3; i <= 3; i++) {
        s += `<line x1="${cx + i * 11}" y1="344" x2="${cx + i * 7}" y2="276" stroke="${P.edgeSub}" stroke-width="0.6"/>`;
      }
      // Iconic Coin Medallion (古銅錢裝飾)
      s += `<circle cx="${cx}" cy="310" r="11" fill="${P.mainShade}" stroke="${P.edge}" stroke-width="1.6" filter="url(#artGlow_${id})"/>`;
      s += `<rect x="${cx - 3.6}" y="306.4" width="7.2" height="7.2" fill="none" stroke="${P.edge}" stroke-width="1.1"/>`;

      // 8 Iconic Flared Pagoda Segments (八節倒梯形斗拱)
      let y = 276;
      const segH = 22.5;
      for (let i = 0; i < 8; i++) {
        const yt = y - segH;
        const botW = 24;
        const topW = 32;
        // Main pagoda trapezoid
        s += `<path d="M${cx - botW},${y} L${cx - topW},${yt} L${cx + topW},${yt} L${cx + botW},${y} Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
        // Left lit facet for 3D architectural volume
        s += `<path d="M${cx - botW},${y} L${cx - topW},${yt} L${cx - 9},${yt} L${cx - 7},${y} Z" fill="${P.mainLit}" opacity="0.42"/>`;
        // Upturned Ruyi corner eaves (如意角飾)
        s += `<path d="M${cx - topW},${yt} Q${cx - topW - 5},${yt - 1} ${cx - topW - 4},${yt - 5} Q${cx - topW + 1},${yt - 3} ${cx - topW + 3},${yt}" fill="none" stroke="${P.edge}" stroke-width="1.1"/>`;
        s += `<path d="M${cx + topW},${yt} Q${cx + topW + 5},${yt - 1} ${cx + topW + 4},${yt - 5} Q${cx + topW - 1},${yt - 3} ${cx + topW - 3},${yt}" fill="none" stroke="${P.edge}" stroke-width="1.1"/>`;
        // Curtain wall mullions & horizontal light bands
        for (let m = -2; m <= 2; m++) {
          s += `<line x1="${cx + m * 8.5}" y1="${y}" x2="${cx + m * 11}" y2="${yt}" stroke="${P.edgeSub}" stroke-width="0.55"/>`;
        }
        // Glowing tier rim band
        s += `<rect x="${cx - topW}" y="${yt}" width="${topW * 2}" height="2.2" fill="${i === 7 ? P.accent2 : P.edge}" filter="url(#artGlow_${id})" opacity="0.92"/>`;
        // Interior illuminated floor bands
        s += `<rect x="${cx - 22}" y="${yt + 6}" width="44" height="1.5" fill="${P.win}" opacity="0.55"/>`;
        s += `<rect x="${cx - 20}" y="${yt + 12}" width="40" height="1.4" fill="${P.winAlt}" opacity="0.38"/>`;
        s += `<rect x="${cx - 18}" y="${yt + 17}" width="36" height="1.2" fill="${P.win}" opacity="0.28"/>`;
        y = yt;
      }

      // Observation Deck & Stepped Crown (y ≈ 96)
      s += `<path d="M${cx - 18},${y} L${cx - 15},${y - 16} L${cx + 15},${y - 16} L${cx + 18},${y} Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<rect x="${cx - 13}" y="${y - 12}" width="26" height="4" fill="${P.accent2}" opacity="0.72" filter="url(#artGlow_${id})"/>`;
      s += `<path d="M${cx - 11},${y - 16} L${cx - 8},${y - 34} L${cx + 8},${y - 34} L${cx + 11},${y - 16} Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<rect x="${cx - 5}" y="${y - 46}" width="10" height="12" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="0.8"/>`;

      // Needle Spire + Dual Aviation Beacons
      s += `<line x1="${cx}" y1="${y - 46}" x2="${cx}" y2="10" stroke="url(#artGold_${id})" stroke-width="2.4" filter="url(#artGlow_${id})"/>`;
      s += `<circle cx="${cx}" cy="10" r="3" fill="#fff9e6" filter="url(#artGlow_${id})"/>`;
      s += `<circle cx="${cx - 14}" cy="${y - 16}" r="1.8" fill="#ff5e6c" class="art-beacon"/>`;
      s += `<circle cx="${cx + 14}" cy="${y - 16}" r="1.8" fill="#ff5e6c" class="art-beacon"/>`;
      s += `</g>`;

      // Atmospheric ground mist
      s += `<rect x="0" y="348" width="1200" height="52" fill="url(#artMist_${id})" opacity="0.55"/>`;
      return s;
    },

    /* ==================== 2. KAOHSIUNG E-DA WORLD ==================== */
    kaohsiung(r, P) {
      const id = 'kaohsiung';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      const paperM = STYLE === 'papercut' ? ` filter="url(#paperDepth_${id})"` : '';
      let s = '';

      // Layered Dashu / Guanyin hills
      s += `<path d="M0,342 Q180,272 390,308 Q620,256 850,304 Q1040,278 1200,322 L1200,400 L0,400 Z" fill="${P.far}" opacity="0.65"/>`;
      s += `<path d="M0,362 Q240,318 490,344 Q760,310 1020,340 Q1120,328 1200,346 L1200,400 L0,400 Z" fill="${P.mid}" opacity="0.72"${paperM}/>`;
      s += richBuildings(r, P, { from: 15, to: 575, ground: 364, minH: 18, maxH: 54, minW: 24, maxW: 48, fill: P.mid, litFill: P.mainLit, winP: 0.34 });

      // === ROYAL EUROPEAN CASTLE (x=610..835) ===
      const cx = 724;
      s += `<g${paperG}>`;
      // Main palace hall + upper keep
      s += `<rect x="${cx - 98}" y="294" width="196" height="72" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<rect x="${cx - 62}" y="260" width="124" height="36" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Battlements / roof cornice lights
      s += `<line x1="${cx - 98}" y1="294" x2="${cx + 98}" y2="294" stroke="${P.edge}" stroke-width="2" filter="url(#artGlow_${id})"/>`;
      s += `<line x1="${cx - 62}" y1="260" x2="${cx + 62}" y2="260" stroke="${P.accent2}" stroke-width="1.6" filter="url(#artGlow_${id})"/>`;

      // 5 Ornate Spire Towers with roof ribs & finials
      const towers = [
        [cx - 86, 246, 26, 40],
        [cx - 42, 218, 24, 44],
        [cx,      188, 32, 54],
        [cx + 42, 218, 24, 44],
        [cx + 86, 246, 26, 40]
      ];
      towers.forEach(([tx, ty, tw, rh]) => {
        s += `<rect x="${tx - tw / 2}" y="${ty}" width="${tw}" height="${366 - ty}" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
        // Lit facet
        s += `<rect x="${tx - tw / 2}" y="${ty}" width="${tw * 0.36}" height="${366 - ty}" fill="${P.mainLit}" opacity="0.45"/>`;
        // Conical gothic spire
        s += `<polygon points="${tx - tw / 2 - 5},${ty} ${tx},${ty - rh} ${tx + tw / 2 + 5},${ty}" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
        s += `<line x1="${tx}" y1="${ty - rh}" x2="${tx}" y2="${ty}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
        // Spire finial + glowing tip
        s += `<line x1="${tx}" y1="${ty - rh}" x2="${tx}" y2="${ty - rh - 10}" stroke="${P.edge}" stroke-width="1.1"/>`;
        s += `<circle cx="${tx}" cy="${ty - rh - 10}" r="2.2" fill="${P.edge}" filter="url(#artGlow_${id})"/>`;
        // Arched tower lancet windows
        s += `<rect x="${tx - 3.5}" y="${ty + 12}" width="7" height="16" rx="3.5" fill="${P.win}" opacity="0.82"/>`;
        if (tw >= 30) {
          // Central rose window
          s += `<circle cx="${tx}" cy="${ty + 44}" r="7.5" fill="${P.mainShade}" stroke="${P.edge}" stroke-width="1.1"/>`;
          s += `<circle cx="${tx}" cy="${ty + 44}" r="4" fill="${P.win}" opacity="0.75"/>`;
        }
      });

      // Palace arched colonnade windows
      for (let wx = cx - 76; wx <= cx + 68; wx += 18) {
        s += `<path d="M${wx},356 L${wx},320 A4.5,4.5 0 0 1 ${wx + 9},320 L${wx + 9},356 Z" fill="${P.win}" opacity="0.52"/>`;
      }
      // Grand central arch gate
      s += `<path d="M${cx - 14},366 L${cx - 14},332 A14,14 0 0 1 ${cx + 14},332 L${cx + 14},366 Z" fill="${P.accent}" opacity="0.34" stroke="${P.edge}" stroke-width="1.1"/>`;

      // === ICONIC E-DA FERRIS WHEEL (985, 204, r=108) ===
      const wx = 985, wy = 204, rad = 108;
      s += `<circle cx="${wx}" cy="${wy}" r="142" fill="url(#artHaze_${id})"/>`;
      // Structural steel A-frame support legs + cross truss
      s += `<line x1="${wx}" y1="${wy}" x2="${wx - 64}" y2="366" stroke="${P.main}" stroke-width="8"/>`;
      s += `<line x1="${wx}" y1="${wy}" x2="${wx + 64}" y2="366" stroke="${P.main}" stroke-width="8"/>`;
      s += `<line x1="${wx}" y1="${wy}" x2="${wx - 64}" y2="366" stroke="${P.edgeSub}" stroke-width="1.2"/>`;
      s += `<line x1="${wx}" y1="${wy}" x2="${wx + 64}" y2="366" stroke="${P.edgeSub}" stroke-width="1.2"/>`;
      s += `<line x1="${wx - 48}" y1="326" x2="${wx + 48}" y2="326" stroke="${P.edgeSub}" stroke-width="2.2"/>`;
      s += `<line x1="${wx - 34}" y1="292" x2="${wx + 34}" y2="292" stroke="${P.edgeSub}" stroke-width="1.4"/>`;

      // Rotating Wheel Assembly
      s += `<g class="eda-spin" style="transform-origin:${wx}px ${wy}px">`;
      s += `<circle cx="${wx}" cy="${wy}" r="${rad}" fill="none" stroke="${P.edge}" stroke-width="3.2" filter="url(#artGlow_${id})"/>`;
      s += `<circle cx="${wx}" cy="${wy}" r="${rad - 11}" fill="none" stroke="${P.accent2}" stroke-width="1.6" opacity="0.88"/>`;
      s += `<circle cx="${wx}" cy="${wy}" r="${rad - 24}" fill="none" stroke="${P.edgeSub}" stroke-width="0.9" stroke-dasharray="4 6"/>`;
      s += `<circle cx="${wx}" cy="${wy}" r="34" fill="none" stroke="${P.edge}" stroke-width="1.3" opacity="0.72"/>`;
      const spokes = 24;
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        const x2 = wx + Math.cos(a) * rad, y2 = wy + Math.sin(a) * rad;
        const x1 = wx + Math.cos(a) * 14, y1 = wy + Math.sin(a) * 14;
        s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${P.edgeSub}" stroke-width="0.95"/>`;
        // Detailed illuminated passenger gondola capsule
        const col = i % 3 === 0 ? P.edge : (i % 3 === 1 ? P.accent2 : P.winAlt);
        s += `<rect x="${(x2 - 4).toFixed(1)}" y="${(y2 - 3.5).toFixed(1)}" width="8" height="7" rx="3" fill="${P.mainShade}" stroke="${col}" stroke-width="1.3"/>`;
        s += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.6" fill="${col}"/>`;
      }
      s += `</g>`;
      // Center hub medallion
      s += `<circle cx="${wx}" cy="${wy}" r="14" fill="${P.mainShade}" stroke="${P.edge}" stroke-width="2"/>`;
      s += `<circle cx="${wx}" cy="${wy}" r="6" fill="${P.edge}" filter="url(#artGlow_${id})"/>`;
      s += `</g>`;

      // Ground plaza promenade + warm uplights
      s += `<rect x="0" y="362" width="1200" height="38" fill="${P.mainShade}"/>`;
      s += `<line x1="0" y1="362" x2="1200" y2="362" stroke="${P.edgeSub}" stroke-width="1"/>`;
      for (let lx = 560; lx <= 1160; lx += 44) {
        s += `<circle cx="${lx}" cy="364" r="2" fill="${P.edge}" filter="url(#artGlow_${id})" opacity="0.75"/>`;
      }
      return s;
    },

    /* ==================== 3. TAMSUI & BALI DANJIANG BRIDGE ==================== */
    tamsui(r, P) {
      const id = 'tamsui';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      let s = '';

      // Layered Guanyin Mountain (觀音山)
      s += `<path d="M0,322 Q130,254 270,278 Q410,228 565,286 Q700,264 850,322 Z" fill="${P.far}" opacity="0.74"/>`;
      s += `<path d="M0,324 Q190,284 360,304 Q520,278 690,324 Z" fill="${P.mid}" opacity="0.76"/>`;

      // Bali (left) & Tamsui (right) waterfront towns
      s += richBuildings(r, P, { from: 10, to: 465, ground: 324, minH: 14, maxH: 46, minW: 20, maxW: 44, fill: P.mid, litFill: P.mainLit, winP: 0.36 });
      s += richBuildings(r, P, { from: 1065, to: 1195, ground: 324, minH: 18, maxH: 58, minW: 20, maxW: 38, fill: P.mid, litFill: P.mainLit, winP: 0.42 });

      // === DANJIANG BRIDGE (Zaha Hadid sculptural asymmetrical single pylon) ===
      const px = 876, topY = 102, deckY = 298;
      s += `<g${paperG}>`;
      // Back-plane & front-plane fan stay cables (14 pairs)
      for (let i = 1; i <= 14; i++) {
        const lx = px - 22 - i * 26;
        const rx = px + 20 + i * 22;
        const ay = topY + 14 + i * 7.2;
        s += `<line x1="${px}" y1="${ay.toFixed(1)}" x2="${lx}" y2="${deckY}" stroke="${P.edge}" stroke-width="1.05" opacity="${(0.24 + (14 - i) * 0.03).toFixed(2)}"/>`;
        if (rx < 1196) {
          s += `<line x1="${px + 2}" y1="${ay.toFixed(1)}" x2="${rx}" y2="${deckY}" stroke="${P.accent2}" stroke-width="1.05" opacity="${(0.24 + (14 - i) * 0.03).toFixed(2)}"/>`;
        }
      }
      // Sculptural curved concrete pylon with signature hollow aperture
      s += `<path d="M${px - 22},324 Q${px - 16},248 ${px - 6},${topY} L${px + 7},${topY} Q${px + 22},248 ${px + 30},324 L${px + 12},324 Q${px + 8},266 ${px + 1},236 Q${px - 5},266 ${px - 8},324 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Illuminated inner contour & crown beacon
      s += `<path d="M${px - 10},294 Q${px - 4},242 ${px},${topY + 6}" fill="none" stroke="${P.edge}" stroke-width="1.1" opacity="0.78"/>`;
      s += `<circle cx="${px}" cy="${topY - 2}" r="3.4" fill="${P.edge}" filter="url(#artGlow_${id})"/>`;

      // Sleek curved bridge deck + dual light ribbons + streetlamps
      s += `<path d="M460,${deckY + 4} Q830,${deckY - 6} 1200,${deckY + 3} L1200,${deckY + 11} Q830,${deckY + 2} 460,${deckY + 10} Z" fill="${P.mainShade}" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
      s += `<path d="M460,${deckY + 4} Q830,${deckY - 6} 1200,${deckY + 3}" fill="none" stroke="${P.edge}" stroke-width="2" filter="url(#artGlow_${id})"/>`;
      for (let lx = 490; lx <= 1180; lx += 32) {
        const dy = deckY - Math.sin(((lx - 460) / 740) * Math.PI) * 5;
        s += `<line x1="${lx}" y1="${dy.toFixed(1)}" x2="${lx}" y2="${(dy - 7).toFixed(1)}" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
        s += `<circle cx="${lx}" cy="${(dy - 7).toFixed(1)}" r="1.6" fill="${P.win}" opacity="0.88"/>`;
      }
      // Sculpted bridge piers
      [565, 705, 1042].forEach((bx) => {
        s += `<path d="M${bx - 7},${deckY + 6} L${bx + 7},${deckY + 6} L${bx + 4},324 L${bx - 4},324 Z" fill="${P.main}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
      });
      s += `</g>`;

      // Wide Tamsui River + crisp reflection
      s += `<rect x="0" y="324" width="1200" height="76" fill="url(#artWater_${id})"/>`;
      s += `<line x1="0" y1="324" x2="1200" y2="324" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
      // Inverted glowing pylon & deck reflection
      s += `<path d="M${px - 18},326 L${px + 22},326 L${px + 5},396 L${px - 5},396 Z" fill="${P.edge}" opacity="0.14"/>`;
      s += `<rect x="480" y="332" width="700" height="2" fill="${P.edge}" opacity="0.22"/>`;
      s += waterRipples(r, P, 328, 394, 28, px);
      s += ukiyoeWaves(P, 336);
      return s;
    },

    /* ==================== 4. NEW YORK TIMES SQUARE ==================== */
    newyork(r, P) {
      const id = 'newyork';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      let s = '';

      // Dense Manhattan skyline
      s += richBuildings(r, P, { from: 0, to: 1200, ground: 400, minH: 80, maxH: 215, minW: 24, maxW: 58, fill: P.far, winP: 0.16, avoidFrom: 750, avoidTo: 1065 });
      s += richBuildings(r, P, { from: 0, to: 740, ground: 400, minH: 36, maxH: 130, fill: P.mid, litFill: P.mainLit, edge: true, winP: 0.24 });

      // Midground Chrysler Building sunburst crown (at x=692)
      const chx = 692;
      s += `<g opacity="0.88">`;
      s += `<rect x="${chx - 22}" y="210" width="44" height="190" fill="${P.mid}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
      s += `<path d="M${chx - 20},210 Q${chx},162 ${chx + 20},210 Z" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="0.8"/>`;
      s += `<path d="M${chx - 14},190 Q${chx},148 ${chx + 14},190 Z" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="0.8"/>`;
      s += `<line x1="${chx}" y1="148" x2="${chx}" y2="112" stroke="${P.edge}" stroke-width="1.4"/>`;
      s += `</g>`;

      s += `<g${paperG}>`;
      // === EMPIRE STATE BUILDING (x=800) ===
      const ex = 800;
      s += `<path d="M${ex - 58},400 L${ex - 58},266 L${ex - 40},266 L${ex - 40},238 L${ex + 40},238 L${ex + 40},266 L${ex + 58},266 L${ex + 58},400 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<path d="M${ex - 30},238 L${ex - 30},146 L${ex + 30},146 L${ex + 30},238 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<path d="M${ex - 20},146 L${ex - 20},116 L${ex + 20},116 L${ex + 20},146 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Illuminated Art Deco Crown Tiers
      s += `<rect x="${ex - 12}" y="92" width="24" height="24" fill="${P.accent}" opacity="0.82" filter="url(#artGlow_${id})"/>`;
      s += `<rect x="${ex - 6}" y="70" width="12" height="22" fill="${P.accent2}" opacity="0.85" filter="url(#artGlow_${id})"/>`;
      s += `<polygon points="${ex - 2.2},70 ${ex},10 ${ex + 2.2},70" fill="${P.edge}" filter="url(#artGlow_${id})"/>`;
      // Vertical Art Deco fluted limestone ribs & glowing windows
      for (let dx = -22; dx <= 22; dx += 11) {
        s += `<line x1="${ex + dx}" y1="148" x2="${ex + dx}" y2="398" stroke="${P.edgeSub}" stroke-width="0.65"/>`;
      }
      for (let y = 154; y < 394; y += 9) {
        s += `<rect x="${ex - 24}" y="${y}" width="48" height="1.5" fill="${P.win}" opacity="${y < 236 ? 0.48 : 0.28}"/>`;
      }

      // === ONE TIMES SQUARE + WATERFORD CRYSTAL BALL (x=1008) ===
      const tx = 1008;
      s += `<rect x="${tx - 38}" y="148" width="76" height="252" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      const bbCols = STYLE === 'noir-gold'
        ? ['#f5d284', '#ffe7b3', '#7ce8d0', '#f0a66e', '#fff2cc']
        : ['#ff5cd1', '#5af0ff', '#ffe966', '#9a80ff', '#ff7d6b'];
      for (let i = 0; i < 5; i++) {
        const by = 172 + i * 44;
        s += `<rect class="bb" style="animation-delay:${(i * 0.4).toFixed(1)}s" x="${tx - 33}" y="${by}" width="66" height="34" rx="2" fill="${bbCols[i]}" opacity="0.86" stroke="${P.edge}" stroke-width="0.6"/>`;
        // Screen graphic scanlines inside billboard
        s += `<rect x="${tx - 29}" y="${by + 6}" width="38" height="3" fill="#fff" opacity="0.5"/>`;
        s += `<rect x="${tx - 29}" y="${by + 14}" width="52" height="2" fill="#000" opacity="0.28"/>`;
        s += `<rect x="${tx - 29}" y="${by + 21}" width="26" height="4" fill="#fff" opacity="0.38"/>`;
      }
      // Illuminated 2027 Marquee
      s += `<rect x="${tx - 32}" y="146" width="64" height="22" rx="2" fill="${P.mainShade}" stroke="${P.edge}" stroke-width="1"/>`;
      s += `<text x="${tx}" y="162" text-anchor="middle" font-size="14" font-weight="900" letter-spacing="1.5" fill="${P.edge}" filter="url(#artGlow_${id})" font-family="system-ui, sans-serif">2027</text>`;
      // Crystal Ball Truss Mast
      s += `<line x1="${tx - 3}" y1="146" x2="${tx - 1.5}" y2="60" stroke="${P.edgeSub}" stroke-width="1.4"/>`;
      s += `<line x1="${tx + 3}" y1="146" x2="${tx + 1.5}" y2="60" stroke="${P.edgeSub}" stroke-width="1.4"/>`;
      for (let my = 68; my < 142; my += 10) {
        s += `<line x1="${tx - 3}" y1="${my}" x2="${tx + 3}" y2="${my + 6}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
      }
      // Waterford Crystal Ball (keeps id="nyBall" for app.js drop animation!)
      s += `<g id="nyBall" class="ball">`;
      s += `<circle cx="${tx}" cy="78" r="24" fill="rgba(185,244,255,0.2)"/>`;
      s += `<circle cx="${tx}" cy="78" r="14" fill="#e6fbff" stroke="#ffffff" stroke-width="1.2" filter="url(#artGlow_${id})"/>`;
      // Geodesic crystal facets
      s += `<polygon points="${tx},64 ${tx + 12},78 ${tx},92 ${tx - 12},78" fill="none" stroke="rgba(120,180,255,0.65)" stroke-width="0.9"/>`;
      s += `<ellipse cx="${tx}" cy="78" rx="13" ry="5" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="0.8"/>`;
      s += `<ellipse cx="${tx}" cy="78" rx="5.5" ry="13" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="0.8"/>`;
      s += `<circle cx="${tx - 4}" cy="73" r="3" fill="#ffffff"/>`;
      s += `</g>`;

      // Flanking Times Square neon towers
      s += `<rect x="1084" y="204" width="116" height="196" fill="url(#artMain_${id})" stroke="${P.edgeSub}" stroke-width="0.8"/>`;
      for (let i = 0; i < 4; i++) {
        s += `<rect class="bb" style="animation-delay:${(i * 0.6).toFixed(1)}s" x="1094" y="${220 + i * 42}" width="96" height="28" rx="2" fill="${bbCols[(i + 2) % 5]}" opacity="0.72"/>`;
      }
      s += `<rect x="878" y="246" width="84" height="154" fill="url(#artMain_${id})" stroke="${P.edgeSub}" stroke-width="0.8"/>`;
      for (let i = 0; i < 3; i++) {
        s += `<rect class="bb" style="animation-delay:${(i * 0.5 + 0.3).toFixed(1)}s" x="886" y="${258 + i * 42}" width="68" height="28" rx="2" fill="${bbCols[(i + 3) % 5]}" opacity="0.68"/>`;
      }
      s += `</g>`;
      return s;
    },

    /* ==================== 5. MT. FUJI & LAKE KAWAGUCHIKO ==================== */
    kawaguchiko(r, P) {
      const id = 'kawaguchiko';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      let s = '';

      // Distant Misaka mountain foothills
      s += `<path d="M0,318 Q160,264 340,296 Q500,256 660,308 L660,328 L0,328 Z" fill="${P.far}" opacity="0.74"/>`;
      // Lakeside Japanese ryokan roofs & warm shoji windows
      s += richBuildings(r, P, { from: 16, to: 495, ground: 326, minH: 16, maxH: 40, minW: 24, maxW: 50, fill: P.mid, winP: 0.32 });

      // === MOUNT FUJI (fx=900) ===
      const fx = 900;
      s += `<g${paperG}>`;
      // Volcanic symmetrical cone with subtle Hoei shoulder on right
      s += `<path d="M${fx - 320},326 Q${fx - 150},246 ${fx - 46},98 L${fx + 46},98 Q${fx + 140},230 ${fx + 215},268 Q${fx + 236},274 ${fx + 250},290 Q${fx + 286},310 ${fx + 320},326 Z" fill="url(#artMainV_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Lit moonlight left slope highlight
      s += `<path d="M${fx - 320},326 Q${fx - 150},246 ${fx - 46},98 L${fx - 12},98 Q${fx - 86},220 ${fx - 190},326 Z" fill="${P.mainLit}" opacity="0.34"/>`;
      // Sculpted Snowcap with authentic ridges & gullies
      s += `<path d="M${fx - 46},98 L${fx + 46},98 Q${fx + 82},152 ${fx + 114},188 L${fx + 80},172 L${fx + 52},204 L${fx + 24},176 L${fx - 4},208 L${fx - 32},178 L${fx - 64},202 L${fx - 88},174 L${fx - 114},188 Q${fx - 82},152 ${fx - 46},98 Z" fill="${STYLE === 'ukiyoe-gold' ? '#f6e7c1' : '#f2f7ff'}" opacity="0.92" stroke="${P.edge}" stroke-width="0.6"/>`;
      // Subtle snow shadow grooves
      s += `<path d="M${fx + 8},98 L${fx + 24},176 L${fx + 52},204 L${fx + 46},98 Z" fill="${P.far}" opacity="0.22"/>`;

      // Pine forest silhouette along shoreline
      let pines = '';
      for (let px = 490; px < 690; px += 14) {
        const ph = 14 + (px % 5) * 4;
        pines += `<polygon points="${px},326 ${px + 7},${326 - ph} ${px + 14},326" fill="${P.mainShade}"/>`;
      }
      s += pines;

      // Lakeside Torii Gate (鳥居) + Stone Lantern (石燈籠)
      const tx = 602;
      s += `<path d="M${tx - 38},274 Q${tx},282 ${tx + 38},274 L${tx + 33},282 Q${tx},288 ${tx - 33},282 Z" fill="${P.accent2}" stroke="${P.edge}" stroke-width="0.8"/>`;
      s += `<rect x="${tx - 26}" y="288" width="52" height="4.5" fill="${P.accent2}" opacity="0.9"/>`;
      s += `<rect x="${tx - 19}" y="280" width="5.5" height="46" fill="${P.accent2}" opacity="0.9"/>`;
      s += `<rect x="${tx + 13.5}" y="280" width="5.5" height="46" fill="${P.accent2}" opacity="0.9"/>`;
      s += `<rect x="${tx - 2.5}" y="280" width="5" height="10" fill="${P.edge}"/>`;
      // Stone Lantern beside Torii
      s += `<rect x="${tx + 46}" y="314" width="6" height="12" fill="${P.main}"/>`;
      s += `<rect x="${tx + 44}" y="306" width="10" height="8" fill="${P.win}" filter="url(#artGlow_${id})"/>`;
      s += `<polygon points="${tx + 41},306 ${tx + 49},299 ${tx + 57},306" fill="${P.main}"/>`;
      s += `</g>`;

      // Lake Kawaguchiko + Inverted Mt. Fuji Reflection (逆富士)
      s += `<rect x="0" y="326" width="1200" height="74" fill="url(#artWater_${id})"/>`;
      s += `<line x1="0" y1="326" x2="1200" y2="326" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
      s += `<path d="M${fx - 260},326 Q${fx - 120},360 ${fx - 36},396 L${fx + 36},396 Q${fx + 120},360 ${fx + 260},326 Z" fill="${P.far}" opacity="0.45"/>`;
      s += `<path d="M${fx - 36},396 L${fx + 36},396 L${fx + 76},368 L${fx - 76},368 Z" fill="#fff4d8" opacity="0.18"/>`;
      s += waterRipples(r, P, 330, 394, 24, fx);
      s += ukiyoeWaves(P, 338);
      return s;
    },

    /* ==================== 6. DUBAI BURJ KHALIFA & BURJ AL ARAB ==================== */
    dubai(r, P) {
      const id = 'dubai';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      let s = '';

      // Downtown Dubai high-rise skyline
      s += richBuildings(r, P, { from: 0, to: 750, ground: 394, minH: 50, maxH: 195, fill: P.far, winP: 0.14 });
      s += richBuildings(r, P, { from: 0, to: 730, ground: 396, minH: 25, maxH: 108, fill: P.mid, litFill: P.mainLit, edge: true, winP: 0.22 });

      s += `<g${paperG}>`;
      // === BURJ KHALIFA (12 spiraling setback tiers, x=855) ===
      const cx = 855;
      const tiers = [
        [52, 42], [44, 40], [37, 38], [31, 35], [26, 33], [21, 31],
        [17, 29], [13.5, 27], [10.5, 25], [8, 23], [5.8, 21], [3.8, 19]
      ];
      let y = 396;
      tiers.forEach(([hw, h], i) => {
        const off = i % 2 ? 2.5 : -2.5;
        const x0 = cx - hw + off;
        s += `<rect x="${x0.toFixed(1)}" y="${y - h}" width="${(hw * 2).toFixed(1)}" height="${h + 1}" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
        // 3D lit left wing
        s += `<rect x="${x0.toFixed(1)}" y="${y - h}" width="${(hw * 0.6).toFixed(1)}" height="${h}" fill="${P.mainLit}" opacity="0.45"/>`;
        // Horizontal LED light-show bands on every tier
        s += `<rect x="${(x0 + 2).toFixed(1)}" y="${y - h + 2}" width="${(hw * 2 - 4).toFixed(1)}" height="1.8" fill="${P.edge}" opacity="0.88" filter="url(#artGlow_${id})"/>`;
        s += `<rect x="${(x0 + 3).toFixed(1)}" y="${y - h / 2}" width="${(hw * 2 - 6).toFixed(1)}" height="1.2" fill="${P.win}" opacity="0.42"/>`;
        y -= h;
      });
      // Center vertical luminous spine
      s += `<line x1="${cx}" y1="${y}" x2="${cx}" y2="396" stroke="${P.edge}" stroke-width="1.8" opacity="0.88" filter="url(#artGlow_${id})"/>`;
      // Iconic needle spire
      s += `<polygon points="${cx - 2.6},${y} ${cx},4 ${cx + 2.6},${y}" fill="url(#artGold_${id})" filter="url(#artGlow_${id})"/>`;
      s += `<circle cx="${cx}" cy="4" r="2.6" fill="#fffdf2" filter="url(#artGlow_${id})"/>`;

      // === BURJ AL ARAB (x=1052) ===
      const bx = 1052;
      // Vertical structural mast
      s += `<rect x="${bx}" y="170" width="8" height="226" fill="${P.main}" stroke="${P.edge}" stroke-width="0.9"/>`;
      // Billowing double-curved sail
      s += `<path d="M${bx + 8},396 L${bx + 8},184 Q${bx + 106},232 ${bx + 126},396 Z" fill="url(#artGold_${id})" opacity="0.34" stroke="${P.edge}" stroke-width="1.2"/>`;
      // Exoskeleton diagonal X-bracing ribs on the sail
      for (let sy = 215; sy <= 365; sy += 34) {
        const ratio = (sy - 184) / 212;
        const sailW = Math.sin(ratio * Math.PI * 0.65) * 116;
        s += `<line x1="${bx + 8}" y1="${sy}" x2="${(bx + 8 + sailW).toFixed(1)}" y2="${sy}" stroke="${P.edge}" stroke-width="0.9" opacity="0.65"/>`;
      }
      // Cantilevered helipad near top
      s += `<path d="M${bx},222 L${bx - 26},222 L${bx - 22},228 L${bx},232 Z" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="0.9"/>`;
      s += `<circle cx="${bx - 16}" cy="222" r="2" fill="${P.accent2}" filter="url(#artGlow_${id})"/>`;
      s += `</g>`;

      // Arabian Gulf shoreline & desert dunes
      s += `<path d="M0,396 Q180,376 360,390 T720,384 T1080,392 L1200,388 L1200,400 L0,400 Z" fill="${P.mainShade}" stroke="${P.edgeSub}" stroke-width="0.8"/>`;
      return s;
    },

    /* ==================== 7. LONDON BIG BEN & LONDON EYE ==================== */
    london(r, P) {
      const id = 'london';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      let s = '';

      // Distant London skyline (including The Shard silhouette on far left)
      s += richBuildings(r, P, { from: 0, to: 1200, ground: 370, minH: 36, maxH: 132, fill: P.far, winP: 0.12, avoidFrom: 650, avoidTo: 1200 });
      // The Shard distant glass pyramid
      s += `<polygon points="590,370 614,162 634,370" fill="${P.far}" stroke="${P.edgeSub}" stroke-width="0.7" opacity="0.82"/>`;

      s += `<g${paperG}>`;
      // === LONDON EYE (ex=784, ey=226, R=130) ===
      const ex = 784, ey = 226, R = 130;
      // Cantilevered A-frame support legs
      s += `<path d="M${ex},${ey} L${ex - 36},370 L${ex - 24},370 L${ex},${ey + 30} L${ex + 24},370 L${ex + 36},370 Z" fill="${P.main}" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
      s += `<g class="eye-spin" style="transform-origin:${ex}px ${ey}px">`;
      s += `<circle cx="${ex}" cy="${ey}" r="${R}" fill="none" stroke="${P.accent2}" stroke-width="3.2" filter="url(#artGlow_${id})"/>`;
      s += `<circle cx="${ex}" cy="${ey}" r="${R - 8}" fill="none" stroke="${P.edge}" stroke-width="1.2" opacity="0.76"/>`;
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const x1 = ex + Math.cos(a) * 14, y1 = ey + Math.sin(a) * 14;
        const x2 = ex + Math.cos(a) * (R - 8), y2 = ey + Math.sin(a) * (R - 8);
        if (i % 2 === 0) {
          s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${P.edgeSub}" stroke-width="0.7"/>`;
        }
        // Ovoid glass capsules
        const cxp = ex + Math.cos(a) * (R + 4.5), cyp = ey + Math.sin(a) * (R + 4.5);
        s += `<ellipse cx="${cxp.toFixed(1)}" cy="${cyp.toFixed(1)}" rx="4.2" ry="2.8" fill="${P.mainShade}" stroke="${P.accent2}" stroke-width="1.1"/>`;
      }
      s += `</g>`;
      s += `<circle cx="${ex}" cy="${ey}" r="11" fill="${P.mainShade}" stroke="${P.edge}" stroke-width="1.6"/>`;

      // === PALACE OF WESTMINSTER ===
      s += `<rect x="1002" y="294" width="198" height="76" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Gothic spires & pinnacles along roof
      for (let x = 1008; x < 1196; x += 22) {
        s += `<path d="M${x},294 L${x},276 L${x + 4},265 L${x + 8},276 L${x + 8},294 Z" fill="${P.mainLit}" stroke="${P.edgeSub}" stroke-width="0.6"/>`;
      }
      // Victoria Tower on far right
      s += `<rect x="1148" y="210" width="46" height="86" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<polygon points="1146,210 1171,182 1196,210" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="0.8"/>`;
      // Gothic arched windows
      for (let x = 1012; x < 1192; x += 11) {
        s += `<rect x="${x}" y="310" width="4.5" height="12" rx="2.2" fill="${P.win}" opacity="0.62"/>`;
        s += `<rect x="${x}" y="334" width="4.5" height="12" rx="2.2" fill="${P.win}" opacity="0.45"/>`;
      }

      // === ELIZABETH TOWER / BIG BEN (bx=958) ===
      const bx = 958;
      // Shaft
      s += `<rect x="${bx - 20}" y="150" width="40" height="220" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Gothic vertical tracery ribs
      for (let dx = -12; dx <= 12; dx += 8) {
        s += `<line x1="${bx + dx}" y1="152" x2="${bx + dx}" y2="368" stroke="${P.edgeSub}" stroke-width="0.6"/>`;
      }
      // Clock housing
      s += `<rect x="${bx - 26}" y="98" width="52" height="52" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      // Belfry & ornate pyramidal roof
      s += `<rect x="${bx - 20}" y="70" width="40" height="28" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<polygon points="${bx - 23},70 ${bx},14 ${bx + 23},70" fill="url(#artMainV_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<line x1="${bx}" y1="14" x2="${bx}" y2="2" stroke="${P.edge}" stroke-width="2" filter="url(#artGlow_${id})"/>`;
      // Glowing Golden Clock Face with Roman ticks
      s += `<circle cx="${bx}" cy="124" r="18" fill="#fff3cf" stroke="${P.edge}" stroke-width="2" filter="url(#artGlow_${id})"/>`;
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2;
        s += `<line x1="${(bx + Math.cos(a) * 12).toFixed(1)}" y1="${(124 + Math.sin(a) * 12).toFixed(1)}" x2="${(bx + Math.cos(a) * 15.5).toFixed(1)}" y2="${(124 + Math.sin(a) * 15.5).toFixed(1)}" stroke="#4a3412" stroke-width="1.2"/>`;
      }
      // Hands pointing right at midnight
      s += `<line x1="${bx}" y1="124" x2="${bx}" y2="110" stroke="#2c1d08" stroke-width="2" stroke-linecap="round"/>`;
      s += `<line x1="${bx}" y1="124" x2="${bx + 4}" y2="114" stroke="#2c1d08" stroke-width="2.2" stroke-linecap="round"/>`;
      // Belfry glowing lancets
      for (let i = -1; i <= 1; i++) {
        s += `<rect x="${bx + i * 11 - 3}" y="78" width="6" height="14" rx="3" fill="${P.win}" opacity="0.88"/>`;
      }
      s += `</g>`;

      // Thames River + reflections
      s += `<rect x="0" y="370" width="1200" height="30" fill="url(#artWater_${id})"/>`;
      s += `<line x1="0" y1="370" x2="1200" y2="370" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
      s += waterRipples(r, P, 374, 396, 18, 920);
      s += ukiyoeWaves(P, 376);
      return s;
    },

    /* ==================== 8. SYDNEY OPERA HOUSE & HARBOUR BRIDGE ==================== */
    sydney(r, P) {
      const id = 'sydney';
      const paperG = STYLE === 'papercut' ? ` filter="url(#paperFront_${id})"` : '';
      let s = '';

      // Distant Circular Quay skyline
      s += richBuildings(r, P, { from: 0, to: 1200, ground: 350, minH: 52, maxH: 158, fill: P.far, winP: 0.14 });

      s += `<g${paperG}>`;
      // === SYDNEY HARBOUR BRIDGE (P0=240 .. P2=640) ===
      const P0 = 240, P2 = 640, deckY = 298;
      const archY = (x, c) => {
        const t = (x - P0) / (P2 - P0);
        return (1 - t) * (1 - t) * deckY + 2 * (1 - t) * t * c + t * t * deckY;
      };
      // Bridge roadway deck + glowing traffic ribbon
      s += `<rect x="0" y="${deckY}" width="700" height="8" fill="${P.main}" stroke="${P.edgeSub}" stroke-width="0.8"/>`;
      s += `<line x1="0" y1="${deckY}" x2="700" y2="${deckY}" stroke="${P.edge}" stroke-width="1.6" opacity="0.8"/>`;
      // Art Deco Granite Pylons with arched windows
      [[P0 - 44, P0], [P2, P2 + 44]].forEach(([x1]) => {
        s += `<rect x="${x1}" y="226" width="44" height="124" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
        s += `<rect x="${x1 + 5}" y="218" width="34" height="8" fill="${P.mainLit}" stroke="${P.edge}" stroke-width="0.7"/>`;
        s += `<rect x="${x1 + 11}" y="246" width="7" height="22" rx="3.5" fill="${P.win}" opacity="0.48"/>`;
        s += `<rect x="${x1 + 26}" y="246" width="7" height="22" rx="3.5" fill="${P.win}" opacity="0.48"/>`;
      });
      // Upper & Lower Steel Arch Chords
      s += `<path d="M${P0},${deckY} Q${(P0 + P2) / 2},126 ${P2},${deckY}" fill="none" stroke="${P.main}" stroke-width="10"/>`;
      s += `<path d="M${P0},${deckY} Q${(P0 + P2) / 2},126 ${P2},${deckY}" fill="none" stroke="${P.edge}" stroke-width="1.8" filter="url(#artGlow_${id})"/>`;
      s += `<path d="M${P0},${deckY} Q${(P0 + P2) / 2},178 ${P2},${deckY}" fill="none" stroke="${P.edgeSub}" stroke-width="3.2"/>`;
      // X-Bracing Truss Lattice between upper & lower arch + vertical hangers
      for (let x = P0 + 18; x < P2 - 14; x += 20) {
        const yTop = archY(x, 126), yBot = archY(x, 178);
        const yTopN = archY(x + 20, 126), yBotN = archY(x + 20, 178);
        s += `<line x1="${x}" y1="${yTop.toFixed(1)}" x2="${x}" y2="${deckY}" stroke="${P.edgeSub}" stroke-width="1"/>`;
        if (x + 20 < P2 - 6) {
          s += `<line x1="${x}" y1="${yTop.toFixed(1)}" x2="${x + 20}" y2="${yBotN.toFixed(1)}" stroke="${P.edgeSub}" stroke-width="0.85"/>`;
          s += `<line x1="${x}" y1="${yBot.toFixed(1)}" x2="${x + 20}" y2="${yTopN.toFixed(1)}" stroke="${P.edgeSub}" stroke-width="0.85"/>`;
        }
        s += `<circle cx="${x}" cy="${(yTop - 3).toFixed(1)}" r="1.8" fill="${P.edge}" filter="url(#artGlow_${id})"/>`;
      }

      // === SYDNEY OPERA HOUSE (x=760..1150) ===
      // Granite Monumental Podium
      s += `<path d="M758,350 L768,328 L1132,328 L1150,350 Z" fill="url(#artMain_${id})" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
      s += `<rect x="782" y="334" width="336" height="4" fill="${P.win}" opacity="0.65"/>`;

      const shell = (x, w, h, flip) => {
        const dir = flip ? -1 : 1;
        const tipX = x + dir * w;
        const baseEnd = x + dir * w * 0.84;
        const c1x = x + dir * w * 0.16, c1y = 328 - h;
        const c2x = x + dir * w * 0.68, c2y = 328 - h * 0.44;
        const shellFill = STYLE === 'cyber-blueprint' ? 'rgba(14,44,78,0.85)' : (STYLE === 'ukiyoe-gold' ? '#f5ead2' : '#f4efe6');
        let sh = `<path d="M${x},328 Q${c1x},${c1y} ${tipX},${328 - h * 1.03} Q${c2x},${c2y} ${baseEnd},328 Z" fill="${shellFill}" stroke="${P.edge}" stroke-width="${P.strokeW}"/>`;
        // Warm recessed glass curtain wall inside shell mouth
        sh += `<path d="M${x + dir * w * 0.36},328 Q${x + dir * w * 0.56},${328 - h * 0.48} ${baseEnd},328 Z" fill="${P.win}" opacity="0.58"/>`;
        // Architectural chevron concrete ribs
        sh += `<path d="M${x + dir * w * 0.28},328 Q${x + dir * w * 0.44},${328 - h * 0.72} ${tipX - dir * 3},${328 - h * 0.99}" fill="none" stroke="rgba(120,108,98,0.52)" stroke-width="1.1"/>`;
        sh += `<path d="M${x + dir * w * 0.52},328 Q${x + dir * w * 0.62},${328 - h * 0.58} ${tipX - dir * 8},${328 - h * 0.84}" fill="none" stroke="rgba(120,108,98,0.38)" stroke-width="0.9"/>`;
        return sh;
      };
      // Concert Hall + Joan Sutherland Theatre + Bennelong shells
      s += shell(788, 126, 134, false);
      s += shell(848, 104, 104, false);
      s += shell(894, 84, 76, false);
      s += shell(956, 114, 118, false);
      s += shell(1008, 92, 90, false);
      s += shell(1046, 70, 62, false);
      s += shell(1108, 52, 42, true);
      s += `</g>`;

      // Sydney Harbour Water + shimmering reflections
      s += `<rect x="0" y="350" width="1200" height="50" fill="url(#artWater_${id})"/>`;
      s += `<line x1="0" y1="350" x2="1200" y2="350" stroke="${P.edgeSub}" stroke-width="0.9"/>`;
      s += waterRipples(r, P, 354, 396, 26, 940);
      s += ukiyoeWaves(P, 358);
      return s;
    }
  };

  /* -----------------------------------------------------------------------
     Render & Seamless Observer Hook into app.js
     ----------------------------------------------------------------------- */
  const cache = {};

  function getActiveCityId() {
    const sel = document.querySelector('.city-tab[aria-selected="true"]');
    if (sel && sel.dataset.city) return sel.dataset.city;
    const h = (location.hash || '').replace(/^#/, '');
    if (h && LANDMARKS[h]) return h;
    return 'taipei';
  }

  function renderArtSVG(cityId) {
    const key = `${STYLE}:${cityId}`;
    if (!cache[key]) {
      const P = PALETTES[STYLE] || PALETTES['noir-gold'];
      const fn = LANDMARKS[cityId] || LANDMARKS.taipei;
      const seed = Array.from(cityId).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 2027);
      const r = rng(seed);
      const body = buildStyleBackdrop(P, cityId, r) + fn(r, P) + buildForegroundFrame(P, cityId);
      cache[key] = `<svg data-art-variant="${STYLE}" data-city="${cityId}" viewBox="0 0 1200 400" preserveAspectRatio="xMaxYMax slice" xmlns="http://www.w3.org/2000/svg">${buildDefs(P, cityId)}<g class="lm art-lm art-${STYLE}">${body}</g></svg>`;
    }
    return cache[key];
  }

  function applyArt() {
    const sky = document.getElementById('skyline');
    if (!sky) return;
    const cityId = getActiveCityId();
    const cur = sky.querySelector('svg[data-art-variant]');
    if (cur && cur.dataset.artVariant === STYLE && cur.dataset.city === cityId) return;
    sky.innerHTML = renderArtSVG(cityId);
  }

  // Observe #skyline mutations triggered by app.js
  function init() {
    const sky = document.getElementById('skyline');
    if (!sky) return;
    applyArt();
    const obs = new MutationObserver(() => applyArt());
    obs.observe(sky, { childList: true });

    // Also update quick-switcher links to preserve current city hash
    document.querySelectorAll('.variant-pill[data-variant-href]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const cid = getActiveCityId();
        location.href = `${a.dataset.variantHref}#${cid}`;
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
