/* ==========================================================================
   La Poderosa Lab Atelier · Interactive 3D Clothing Rail (Vanilla JS)
   Ported with spring-damper pendulum physics, hanger collision, 3D front/back
   rotation, hang-tag inertia, and 360° detail modal.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.getElementById('atelier-rail');
  if (!root) return;

  const ITEMS = [
    {
      id: 'blazer-lino',
      name: 'Americana Bespoke · Lino Crudo',
      description: 'Patronaje anatómico desde cero en lino mediterráneo sin entretelas rígidas, cosida a mano en Maó.',
      kind: 'jacket',
      color: '#E4DDD0',
      trim: '#CFC5B4',
      tag: 'A medida',
      details: ['Lino crudo', 'Patrón único', 'Solapa picada a mano']
    },
    {
      id: 'abrigo-lana',
      name: 'Abrigo Sastre · Lana Italiana',
      description: 'Lana virgen 100 % italiana con caída estructurada, cuello sastre y tres pruebas en el atelier.',
      kind: 'coat',
      color: '#2C2F36',
      trim: '#1A1918',
      tag: '100% Lana',
      details: ['Lana italiana', '3 pruebas', 'Acabado sastre']
    },
    {
      id: 'camisa-algodon',
      name: 'Camisa Sastre · Popelín Orgánico',
      description: 'Corte limpio en algodón orgánico natural con cuello italiano, bolsillos de plastrón y puños rematados.',
      kind: 'shirt',
      color: '#F4F0E8',
      trim: '#DDD6C8',
      tag: 'Atelier',
      details: ['Algodón orgánico', 'Botones nácar', 'Costura francesa']
    },
    {
      id: 'cardigan-okinawa',
      name: 'Cárdigan de Autora · Terracota',
      description: 'Inspirado en la Línea Okinawa: mezcla cálida de lana y algodón con botones artesanales de madera.',
      kind: 'knit',
      color: '#A86442',
      trim: '#874D31',
      tag: 'Autora',
      details: ['Línea Okinawa', 'Lana y algodón', 'Edición limitada']
    },
    {
      id: 'urban-marino',
      name: 'Chaqueta Urban Bespoke · Marino',
      description: 'Chaqueta ligera para hombre y mujer con patrón propio, entretela flotante y entalle al milímetro.',
      kind: 'jacket',
      color: '#262E3A',
      trim: '#181E26',
      tag: 'Menorca',
      details: ['Urban bespoke', 'Entalle anatómico', 'Hecho en Maó']
    },
    {
      id: 'felpa-capsula',
      name: 'Sudadera Personalizada · Gris Melange',
      description: 'Prenda urbana de autora en felpa orgánica de 400 g con capucha estructurada y bolsillo de vivo.',
      kind: 'hoodie',
      color: '#9EA09C',
      trim: '#7D7F7B',
      tag: 'Cápsula',
      details: ['400 g orgánica', 'Corte a medida', 'Pieza única']
    },
    {
      id: 'tee-arena',
      name: 'Camiseta Esencial · Arena',
      description: 'Patrón propio en punto de algodón natural teñido en tono arena suave, pensada para durar años.',
      kind: 'tee',
      color: '#D8CFC2',
      trim: '#C2B7A7',
      tag: 'Slow',
      details: ['Algodón natural', 'Cuello rib', 'Slow fashion']
    }
  ];

  const VB_W = 200, VB_H = 310, ASPECT = VB_W / VB_H;
  const HOOK_TOP = 4, RAIL_R = 4.6, REST = -70, PERSPECTIVE = 1100;
  const GAP = 0.035, MAX_H = 390, MIN_WIDE_H = 200, CAROUSEL_H = 330;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CREW = 'M80,34 C88,45 112,45 120,34';
  const ART = {
    tee: {
      front: {
        body: `${CREW} C132,36 146,40 156,45 C160,48 163,52 164,57 C158,72 152,88 152,102 L153,236 C128,241 72,241 47,236 L48,102 C48,88 42,72 36,57 C37,52 40,48 44,45 C54,40 68,36 80,34 Z`,
        sleeves: ['M44,45 C38,47 33,50 31,55 C24,64 17,76 13,92 C18,100 24,106 30,110 C35,106 42,102 48,102 C47,84 45,62 44,45 Z', 'M156,45 C162,47 167,50 169,55 C176,64 183,76 187,92 C182,100 176,106 170,110 C165,106 158,102 152,102 C153,84 155,62 156,45 Z'],
        under: 'M80,34 C90,30 110,30 120,34 C112,45 88,45 80,34 Z',
        ribs: ['M80,34 C88,45 112,45 120,34 L124,36 C114,50 86,50 76,36 Z'],
        panels: [],
        seams: ['M80,34 C68,36 54,40 44,45', 'M120,34 C132,36 146,40 156,45'],
        stitches: ['M14,93 C19,101 25,106 30,109', 'M186,93 C181,101 175,106 170,109', 'M50,229 C74,233 126,233 150,229'],
        folds: ['M40,56 C58,76 76,94 90,120', 'M160,56 C142,76 124,94 110,120', 'M70,126 C66,164 72,204 66,234', 'M131,128 C135,164 129,204 134,234']
      },
      back: {
        body: 'M80,34 C90,31 110,31 120,34 C132,36 146,40 156,45 C160,48 163,52 164,57 C158,72 152,88 152,102 L153,236 C128,241 72,241 47,236 L48,102 C48,88 42,72 36,57 C37,52 40,48 44,45 C54,40 68,36 80,34 Z',
        sleeves: ['M44,45 C38,47 33,50 31,55 C24,64 17,76 13,92 C18,100 24,106 30,110 C35,106 42,102 48,102 C47,84 45,62 44,45 Z', 'M156,45 C162,47 167,50 169,55 C176,64 183,76 187,92 C182,100 176,106 170,110 C165,106 158,102 152,102 C153,84 155,62 156,45 Z'],
        ribs: ['M80,34 C90,31 110,31 120,34 L121,38 C110,35 90,35 79,38 Z'],
        panels: [],
        seams: ['M80,34 C68,36 54,40 44,45', 'M120,34 C132,36 146,40 156,45'],
        stitches: ['M50,229 C74,233 126,233 150,229'],
        folds: ['M72,120 C68,164 74,204 68,234', 'M128,122 C132,164 126,204 132,234', 'M100,60 C98,150 102,200 100,236']
      }
    },
    knit: {
      front: {
        body: 'M80,34 C88,46 112,46 120,34 L158,46 C162,52 163,60 163,70 L163,226 C140,231 60,231 37,226 L37,70 C37,60 38,52 42,46 Z',
        sleeves: ['M42,46 C32,52 27,62 26,76 L20,216 C26,221 36,222 44,219 L47,98 C46,80 45,62 42,46 Z', 'M158,46 C168,52 173,62 174,76 L180,216 C174,221 164,222 156,219 L153,98 C154,80 155,62 158,46 Z'],
        under: 'M80,34 C90,30 110,30 120,34 C112,46 88,46 80,34 Z',
        ribs: ['M37,211 L163,211 L163,226 C140,231 60,231 37,226 Z', 'M21,203 L45,206 L44,219 C36,222 26,221 20,216 Z', 'M179,203 L155,206 L156,219 C164,222 174,221 180,216 Z', 'M80,34 C88,46 112,46 120,34 L125,37 C115,53 85,53 75,37 Z'],
        panels: [],
        seams: ['M47,98 C46,80 45,62 42,46', 'M153,98 C154,80 155,62 158,46'],
        stitches: [],
        folds: ['M66,60 C62,110 70,160 64,210', 'M134,62 C138,112 130,162 136,210', 'M100,56 C98,110 102,160 100,210']
      },
      back: {
        body: 'M80,34 C90,31 110,31 120,34 L158,46 C162,52 163,60 163,70 L163,226 C140,231 60,231 37,226 L37,70 C37,60 38,52 42,46 Z',
        sleeves: ['M42,46 C32,52 27,62 26,76 L20,216 C26,221 36,222 44,219 L47,98 C46,80 45,62 42,46 Z', 'M158,46 C168,52 173,62 174,76 L180,216 C174,221 164,222 156,219 L153,98 C154,80 155,62 158,46 Z'],
        ribs: ['M37,211 L163,211 L163,226 C140,231 60,231 37,226 Z', 'M21,203 L45,206 L44,219 C36,222 26,221 20,216 Z', 'M179,203 L155,206 L156,219 C164,222 174,221 180,216 Z', 'M80,34 C90,31 110,31 120,34 L122,39 C110,35 90,35 78,39 Z'],
        panels: [],
        seams: ['M47,98 C46,80 45,62 42,46', 'M153,98 C154,80 155,62 158,46'],
        stitches: [],
        folds: ['M68,60 C64,110 70,160 66,210', 'M132,62 C136,112 130,162 134,210']
      }
    },
    hoodie: {
      front: {
        body: 'M80,36 C88,47 112,47 120,36 L160,48 C164,54 165,62 165,72 L165,228 C141,233 59,233 35,228 L35,72 C35,62 36,54 40,48 Z',
        sleeves: ['M40,48 C30,54 25,64 24,80 L18,218 C24,223 35,224 43,221 L46,100 C45,82 43,64 40,48 Z', 'M160,48 C170,54 175,64 176,80 L182,218 C176,223 165,224 157,221 L154,100 C155,82 157,64 160,48 Z'],
        hood: 'M72,42 C64,28 68,12 86,8 L114,8 C132,12 136,28 128,42 C116,30 84,30 72,42 Z',
        under: 'M78,38 C88,31 112,31 122,38 C112,48 88,48 78,38 Z',
        ribs: ['M35,213 L165,213 L165,228 C141,233 59,233 35,228 Z', 'M19,205 L45,208 L43,221 C35,224 24,223 18,218 Z', 'M181,205 L155,208 L157,221 C165,224 176,223 182,218 Z'],
        panels: [{ d: 'M62,148 L138,148 L150,196 L50,196 Z', t: 0.035 }],
        seams: ['M62,148 L52,186', 'M138,148 L148,186', 'M46,100 C45,82 43,64 40,48', 'M154,100 C155,82 157,64 160,48'],
        stitches: ['M64,151 L136,151', 'M51,193 L149,193'],
        folds: ['M68,64 C64,110 70,140 66,148', 'M132,66 C136,110 130,140 134,148'],
        cords: ['M92,50 C91,72 89,88 90,104', 'M108,50 C109,72 111,88 110,104']
      },
      back: {
        body: 'M80,36 C90,32 110,32 120,36 L160,48 C164,54 165,62 165,72 L165,228 C141,233 59,233 35,228 L35,72 C35,62 36,54 40,48 Z',
        sleeves: ['M40,48 C30,54 25,64 24,80 L18,218 C24,223 35,224 43,221 L46,100 C45,82 43,64 40,48 Z', 'M160,48 C170,54 175,64 176,80 L182,218 C176,223 165,224 157,221 L154,100 C155,82 157,64 160,48 Z'],
        ribs: ['M35,213 L165,213 L165,228 C141,233 59,233 35,228 Z', 'M19,205 L45,208 L43,221 C35,224 24,223 18,218 Z', 'M181,205 L155,208 L157,221 C165,224 176,223 182,218 Z'],
        panels: [{ d: 'M76,36 C66,50 64,82 80,110 C88,120 112,120 120,110 C136,82 134,50 124,36 C112,30 88,30 76,36 Z', t: -0.06 }],
        seams: ['M100,32 L100,118'],
        stitches: ['M80,108 C90,116 110,116 120,108'],
        folds: ['M70,120 C66,160 72,190 68,212', 'M130,120 C134,160 128,190 132,212']
      }
    },
    shirt: {
      front: {
        body: 'M80,34 C88,40 112,40 120,34 L160,47 C164,53 165,60 165,70 L163,232 C150,244 124,242 100,238 C76,242 50,244 37,232 L35,70 C35,60 36,53 40,47 Z',
        sleeves: ['M40,47 C30,53 26,63 25,78 L21,204 L45,206 L47,98 C46,80 44,63 40,47 Z', 'M160,47 C170,53 174,63 175,78 L179,204 L155,206 L153,98 C154,80 156,63 160,47 Z'],
        under: 'M80,34 C90,29 110,29 120,34 L120,39 C110,34 90,34 80,39 Z',
        ribs: [],
        panels: [{ d: 'M96,46 L104,46 L104,238 L96,238 Z', t: -0.03 }, { d: 'M55,84 L87,84 L87,118 L71,124 L55,118 Z', t: 0.02 }, { d: 'M113,84 L145,84 L145,118 L129,124 L113,118 Z', t: 0.02 }, { d: 'M100,48 L80,34 C78,42 74,52 69,62 L90,64 Z', t: 0.04 }, { d: 'M100,48 L120,34 C122,42 126,52 131,62 L110,64 Z', t: 0.04 }],
        seams: ['M96,64 L96,238', 'M104,64 L104,238'],
        stitches: ['M57,116 L71,121 L85,116', 'M115,116 L129,121 L143,116'],
        folds: ['M66,128 C62,170 68,200 62,234', 'M134,128 C138,170 132,200 138,234'],
        buttons: [[100, 72], [100, 102], [100, 132], [100, 162], [100, 192], [100, 222]]
      },
      back: {
        body: 'M80,34 C90,30 110,30 120,34 L160,47 C164,53 165,60 165,70 L163,232 C150,244 124,242 100,238 C76,242 50,244 37,232 L35,70 C35,60 36,53 40,47 Z',
        sleeves: ['M40,47 C30,53 26,63 25,78 L21,204 L45,206 L47,98 C46,80 44,63 40,47 Z', 'M160,47 C170,53 174,63 175,78 L179,204 L155,206 L153,98 C154,80 156,63 160,47 Z'],
        ribs: [],
        panels: [{ d: 'M40,47 L80,34 C90,30 110,30 120,34 L160,47 C162,56 163,62 164,68 C130,74 70,74 36,68 C37,62 38,56 40,47 Z', t: 0.025 }],
        seams: ['M36,68 C70,74 130,74 164,68', 'M100,72 L100,238'],
        stitches: [],
        folds: ['M70,90 C66,150 72,200 66,234', 'M130,90 C134,150 128,200 134,234']
      }
    },
    jacket: {
      front: {
        body: 'M80,34 C88,40 112,40 120,34 L162,48 C166,54 167,61 167,72 L166,230 L34,230 L33,72 C33,61 34,54 38,48 Z',
        sleeves: ['M38,48 C28,54 24,64 23,80 L19,218 C26,222 37,222 44,219 L46,100 C45,82 42,64 38,48 Z', 'M162,48 C172,54 176,64 177,80 L181,218 C174,222 163,222 156,219 L154,100 C155,82 158,64 162,48 Z'],
        under: 'M80,34 C90,30 110,30 120,34 L122,40 C110,35 90,35 78,40 Z',
        ribs: [],
        panels: [{ d: 'M100,58 L106,58 L106,230 L100,230 Z', t: -0.07 }, { d: 'M112,86 L142,86 L142,118 L112,118 Z', t: 0.025 }, { d: 'M46,152 L88,152 L88,198 L46,198 Z', t: 0.025 }, { d: 'M112,152 L154,152 L154,198 L112,198 Z', t: 0.025 }, { d: 'M100,58 L80,34 C72,40 64,50 58,64 L90,72 Z', t: -0.04 }, { d: 'M100,58 L120,34 C128,40 136,50 142,64 L110,72 Z', t: -0.04 }],
        seams: ['M100,58 L100,230', 'M46,100 C45,82 42,64 38,48', 'M154,100 C155,82 158,64 162,48'],
        stitches: ['M114,88 L140,88 L140,116 L114,116 Z', 'M48,154 L86,154 L86,196 L48,196 Z', 'M114,154 L152,154 L152,196 L114,196 Z', 'M35,224 L165,224'],
        folds: ['M70,74 C66,110 72,130 68,150', 'M68,200 C66,212 70,220 66,228'],
        buttons: [[106, 84], [106, 118], [106, 152], [106, 186]]
      },
      back: {
        body: 'M80,34 C90,30 110,30 120,34 L162,48 C166,54 167,61 167,72 L166,230 L34,230 L33,72 C33,61 34,54 38,48 Z',
        sleeves: ['M38,48 C28,54 24,64 23,80 L19,218 C26,222 37,222 44,219 L46,100 C45,82 42,64 38,48 Z', 'M162,48 C172,54 176,64 177,80 L181,218 C174,222 163,222 156,219 L154,100 C155,82 158,64 162,48 Z'],
        ribs: [],
        panels: [{ d: 'M80,34 C90,30 110,30 120,34 L126,46 C110,39 90,39 74,46 Z', t: -0.04 }],
        seams: ['M36,76 C70,82 130,82 164,76'],
        stitches: ['M35,224 L165,224'],
        folds: ['M70,90 C66,150 72,196 68,228', 'M130,90 C134,150 128,196 132,228']
      }
    },
    coat: {
      front: {
        body: 'M80,34 C88,40 112,40 120,34 L164,50 C168,56 169,63 169,74 L174,294 L26,294 L31,74 C31,63 32,56 36,50 Z',
        sleeves: ['M36,50 C26,56 22,66 21,82 L16,240 C23,244 34,244 42,241 L45,104 C44,86 40,66 36,50 Z', 'M164,50 C174,56 178,66 179,82 L184,240 C177,244 166,244 158,241 L155,104 C156,86 160,66 164,50 Z'],
        under: 'M80,34 C90,28 110,28 120,34 L118,42 C110,37 90,37 82,42 Z',
        ribs: [],
        panels: [{ d: 'M100,128 L106,128 L106,294 L100,294 Z', t: -0.06 }, { d: 'M100,128 L80,34 C74,44 70,56 66,72 L76,78 L70,90 Z', t: 0.045 }, { d: 'M100,128 L120,34 C126,44 130,56 134,72 L124,78 L130,90 Z', t: 0.045 }, { d: 'M42,206 L84,206 L84,217 L42,217 Z', t: -0.05 }, { d: 'M116,206 L158,206 L158,217 L116,217 Z', t: -0.05 }],
        seams: ['M100,128 L100,294', 'M42,217 L84,217', 'M116,217 L158,217'],
        stitches: ['M28,288 L172,288'],
        folds: ['M60,96 C56,170 64,230 54,292', 'M140,96 C144,170 136,230 146,292'],
        buttons: [[112, 146], [112, 180], [112, 214]]
      },
      back: {
        body: 'M80,34 C90,30 110,30 120,34 L164,50 C168,56 169,63 169,74 L174,294 L26,294 L31,74 C31,63 32,56 36,50 Z',
        sleeves: ['M36,50 C26,56 22,66 21,82 L16,240 C23,244 34,244 42,241 L45,104 C44,86 40,66 36,50 Z', 'M164,50 C174,56 178,66 179,82 L184,240 C177,244 166,244 158,241 L155,104 C156,86 160,66 164,50 Z'],
        ribs: [],
        panels: [{ d: 'M80,34 C90,30 110,30 120,34 L124,48 C110,41 90,41 76,48 Z', t: 0.04 }],
        seams: ['M100,44 L100,294'],
        stitches: ['M28,288 L172,288'],
        folds: ['M62,96 C58,170 66,230 56,292', 'M138,96 C142,170 134,230 144,292']
      }
    }
  };

  const SIDE = {
    tee: { hem: 240, long: false, hood: false, width: 0.23 },
    knit: { hem: 232, long: true, hood: false, width: 0.25 },
    hoodie: { hem: 234, long: true, hood: true, width: 0.33 },
    shirt: { hem: 244, long: true, hood: false, width: 0.25 },
    jacket: { hem: 234, long: true, hood: false, width: 0.27 },
    coat: { hem: 296, long: true, hood: false, width: 0.27 }
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const mix = (color, amount) => {
    if (!amount) return color;
    const keep = Math.round((1 - Math.min(1, Math.abs(amount))) * 1000) / 10;
    return `color-mix(in oklab, ${color} ${keep}%, ${amount > 0 ? 'white' : 'black'})`;
  };
  const lambert = (deg) => {
    const r = (deg * Math.PI) / 180;
    return 0.66 + 0.34 * Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91);
  };
  const footprint = (h, angle, sideW) => {
    const e = clamp(1 - angle / REST, 0, 1);
    const ease = e * e * (3 - 2 * e);
    return h * ASPECT * (sideW + (0.94 - sideW) * ease);
  };

  const maskCache = {};
  function silhouetteMask(kind, side) {
    const k = kind + ':' + side;
    if (maskCache[k]) return maskCache[k];
    const art = ART[kind][side];
    const paths = [art.body, ...art.sleeves, ...(art.hood ? [art.hood] : [])].map((d) => `<path d='${d}'/>`).join('');
    return (maskCache[k] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${VB_W} ${VB_H}' preserveAspectRatio='xMidYMin meet'>${paths}</svg>`)}")`);
  }

  function svgHanger(side, kind) {
    const art = ART[kind][side];
    return `<svg aria-hidden="true" viewBox="0 0 ${VB_W} ${VB_H}" preserveAspectRatio="xMidYMin meet" class="rail-svg">
      ${art.hood ? `<path d="${art.hood}" fill="var(--g-color)"/><path d="${art.hood}" fill="black" fill-opacity="0.22"/>` : ''}
      ${art.under ? `<path d="${art.under}" fill="var(--g-under)"/>` : ''}
      <path d="M38,57 Q70,38 100,36 Q130,38 162,57" fill="none" stroke="black" stroke-opacity="0.22" stroke-width="9.5" stroke-linecap="round" transform="translate(0.6 1.6)"/>
      <path d="M38,57 Q70,38 100,36 Q130,38 162,57" fill="none" stroke="url(#rail-wood)" stroke-width="8.5" stroke-linecap="round"/>
      <path d="M40,54.5 Q71,35.5 100,33.5 Q129,35.5 160,54.5" fill="none" stroke="white" stroke-opacity="0.28" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2" fill="none" stroke="url(#rail-chrome)" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="96" y="27" width="8" height="9" rx="2" fill="url(#rail-chrome)"/>
    </svg>`;
  }

  function svgSide(kind, color, trim) {
    const s = SIDE[kind], hem = s.hem, cuff = s.long ? hem - 24 : 104;
    const body = `M86,60 C85,96 88,132 85,168 C83,196 84,${hem - 18} 85,${hem} C92,${hem + 5} 109,${hem + 5} 116,${hem} C117,${hem - 18} 118,196 116,168 C113,132 116,96 114,60 Z`;
    const sleeve = `M84,56 C84,47 90,43 100,43 C110,43 116,47 116,56 C117,${Math.round(cuff * 0.62)} 119,${cuff - 14} 119,${cuff - 2} C119,${cuff + 4} 116,${cuff + 7} 111,${cuff + 7} C100,${cuff + 8} 90,${cuff + 6} 83,${cuff + 2} C80,${cuff - 1} 80,${cuff - 6} 81,${cuff - 10} C83,${cuff - 24} 83,70 84,56 Z`;
    const hood = s.hood ? `M110,46 C128,36 138,54 134,76 C130,90 118,94 113,86 C113,74 112,60 110,46 Z` : '';
    return `<svg aria-hidden="true" viewBox="0 0 ${VB_W} ${VB_H}" preserveAspectRatio="xMidYMin meet" class="rail-svg">
      <path d="M97.8,35 L102.2,35 L104.5,50 L95.5,50 Z" fill="url(#rail-wood)"/>
      <path d="M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2" fill="none" stroke="url(#rail-chrome)" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="96" y="27" width="8" height="9" rx="2" fill="url(#rail-chrome)"/>
      ${hood ? `<path d="${hood}" fill="${mix(color, -0.14)}"/>` : ''}
      <path d="${body}" fill="${color}"/>
      <path d="${body}" fill="url(#rail-sidevol)"/>
      <path d="${sleeve}" fill="${color}"/>
      <path d="${sleeve}" fill="url(#rail-sidevol)"/>
      <ellipse cx="100" cy="46" rx="10" ry="3.2" fill="${trim}"/>
    </svg>`;
  }

  function svgFabric(kind, side, color, trim) {
    const art = ART[kind][side];
    return `<svg aria-hidden="true" viewBox="0 0 ${VB_W} ${VB_H}" preserveAspectRatio="xMidYMin meet" class="rail-svg">
      <path d="${art.body}" fill="${color}"/>
      ${art.sleeves.map((d) => `<path d="${d}" fill="${color}"/>`).join('')}
      <g clip-path="url(#rail-clip-${kind}-${side})">
        ${kind === 'knit' ? `<rect width="${VB_W}" height="${VB_H}" fill="url(#rail-knit)"/>` : ''}
        ${art.panels.map((p) => `<path d="${p.d}" fill="${mix(color, p.t)}"/>`).join('')}
        ${art.ribs.map((d) => `<path d="${d}" fill="${trim}"/><path d="${d}" fill="url(#rail-rib)"/>`).join('')}
        <g filter="url(#rail-soft)" fill="none" stroke-linecap="round">
          ${art.folds.map((d) => `<path d="${d}" stroke="black" stroke-opacity="0.22" stroke-width="4"/>`).join('')}
        </g>
        <rect width="${VB_W}" height="${VB_H}" fill="url(#rail-volume)"/>
        <rect width="${VB_W}" height="${VB_H}" fill="url(#rail-drape)"/>
      </g>
      <g fill="none" stroke-linecap="round">
        ${art.seams.map((d) => `<path d="${d}" stroke="black" stroke-opacity="0.22" stroke-width="0.8"/>`).join('')}
        ${art.stitches.map((d) => `<path d="${d}" stroke="${mix(color, 0.35)}" stroke-opacity="0.55" stroke-width="0.7" stroke-dasharray="1.6 1.4"/>`).join('')}
        ${(art.cords || []).map((d) => `<path d="${d}" stroke="${trim}" stroke-width="1.8"/>`).join('')}
      </g>
      ${(art.buttons || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${mix(trim, -0.2)}"/><circle cx="${x - 0.6}" cy="${y - 0.7}" r="0.9" fill="white" fill-opacity="0.45"/>`).join('')}
    </svg>`;
  }

  /* Build shared SVG <defs> */
  const defsHtml = `<svg aria-hidden="true" width="0" height="0" style="position:absolute">
    <defs>
      ${Object.keys(ART).map((k) => ['front', 'back'].map((s) => `<clipPath id="rail-clip-${k}-${s}">${[ART[k][s].body, ...ART[k][s].sleeves, ...(ART[k][s].hood ? [ART[k][s].hood] : [])].map((d) => `<path d="${d}"/>`).join('')}</clipPath>`).join('')).join('')}
      <linearGradient id="rail-volume" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="black" stop-opacity="0.32"/><stop offset="0.18" stop-color="black" stop-opacity="0.09"/><stop offset="0.45" stop-color="white" stop-opacity="0.08"/><stop offset="0.82" stop-color="black" stop-opacity="0.11"/><stop offset="1" stop-color="black" stop-opacity="0.34"/></linearGradient>
      <linearGradient id="rail-drape" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="white" stop-opacity="0.15"/><stop offset="0.25" stop-color="white" stop-opacity="0"/><stop offset="0.78" stop-color="black" stop-opacity="0.05"/><stop offset="1" stop-color="black" stop-opacity="0.2"/></linearGradient>
      <linearGradient id="rail-sidevol" gradientUnits="userSpaceOnUse" x1="80" x2="120" y1="0" y2="0"><stop offset="0" stop-color="white" stop-opacity="0.14"/><stop offset="0.68" stop-color="black" stop-opacity="0.08"/><stop offset="1" stop-color="black" stop-opacity="0.28"/></linearGradient>
      <linearGradient id="rail-wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C89B6E"/><stop offset="0.5" stop-color="#8E5F38"/><stop offset="1" stop-color="#59391F"/></linearGradient>
      <linearGradient id="rail-chrome" gradientUnits="userSpaceOnUse" x1="98.5" x2="101.7" y1="0" y2="0"><stop offset="0" stop-color="#9A9A9A"/><stop offset="0.35" stop-color="#FFFFFF"/><stop offset="0.8" stop-color="#5B5B5B"/></linearGradient>
      <pattern id="rail-rib" width="2.6" height="8" patternUnits="userSpaceOnUse"><rect width="1.1" height="8" fill="black" fill-opacity="0.18"/><rect x="1.3" width="0.7" height="8" fill="white" fill-opacity="0.08"/></pattern>
      <pattern id="rail-knit" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0,0 L2.5,4 L5,0" fill="none" stroke="black" stroke-opacity="0.09" stroke-width="0.7"/></pattern>
      <filter id="rail-soft" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter>
    </defs>
  </svg>`;

  root.innerHTML = `
    ${defsHtml}
    <div class="rail-stage" id="rail-stage" role="group" aria-label="Perchero interactivo del atelier">
      <div class="rail-bar" id="rail-bar" aria-hidden="true">
        <div class="rail-bar-shadow"></div>
        <div class="rail-bar-tube"></div>
        <div class="rail-bracket rail-bracket--l"><i></i><i></i></div>
        <div class="rail-bracket rail-bracket--r"><i></i><i></i></div>
      </div>
      ${ITEMS.map((it, i) => `
        <button type="button" class="rail-slot" data-rail-i="${i}" aria-label="${it.name}">
          <span class="rail-swing">
            <span class="rail-shadow" style="-webkit-mask:${silhouetteMask(it.kind, 'front')} top center/contain no-repeat;mask:${silhouetteMask(it.kind, 'front')} top center/contain no-repeat;"></span>
            <span class="rail-side">${svgSide(it.kind, it.color, it.trim)}</span>
            <span class="rail-turn">
              <span class="rail-face rail-face--front" style="--g-color:${it.color};--g-under:${mix(it.color, -0.42)}">
                ${svgHanger('front', it.kind)}
                <span class="rail-drape">
                  ${svgFabric(it.kind, 'front', it.color, it.trim)}
                  <span class="rail-shade" style="-webkit-mask:${silhouetteMask(it.kind, 'front')} top center/contain no-repeat;mask:${silhouetteMask(it.kind, 'front')} top center/contain no-repeat;"></span>
                </span>
              </span>
              <span class="rail-face rail-face--back" style="--g-color:${it.color};--g-under:${mix(it.color, -0.42)}">
                ${svgHanger('back', it.kind)}
                <span class="rail-drape rail-drape--back">
                  ${svgFabric(it.kind, 'back', it.color, it.trim)}
                </span>
              </span>
            </span>
            ${it.tag ? `<span class="rail-tag" aria-hidden="true"><span class="rail-tag-string"></span><span class="rail-tag-card"><i></i>${it.tag}</span></span>` : ''}
          </span>
        </button>
      `).join('')}
    </div>
    <div class="rail-dots" id="rail-dots" hidden></div>
    <div class="rail-caption" aria-live="polite">
      <p class="rail-cap-title" id="rail-cap-title">Desliza el cursor por la barra, arrastra una percha o pulsa una prenda para girarla.</p>
      <p class="rail-cap-desc" id="rail-cap-desc"></p>
    </div>
  `;

  /* Detail modal */
  const modal = document.createElement('div');
  modal.className = 'rail-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="rail-modal-bg"></div>
    <button type="button" class="rail-modal-close" aria-label="Cerrar">Cerrar <span>×</span></button>
    <div class="rail-modal-grid">
      <div class="rail-modal-stage">
        <div class="rail-modal-cord"></div>
        <div class="rail-modal-drag" id="rail-modal-drag">
          <div class="rail-modal-spin" id="rail-modal-spin"></div>
        </div>
      </div>
      <div class="rail-modal-info">
        <p class="rail-modal-num" id="rail-modal-num"></p>
        <h3 class="h2" id="rail-modal-title"></h3>
        <p class="muted" id="rail-modal-desc"></p>
        <ul class="rail-modal-tags" id="rail-modal-tags"></ul>
        <div class="rail-modal-sides">
          <button type="button" data-face="front" class="is-active">Frente</button>
          <button type="button" data-face="back">Espalda</button>
        </div>
        <a href="#cita" class="btn btn--ink" id="rail-modal-cta"><span>Encargar pieza similar</span> <span class="arrow">→</span></a>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const stage = document.getElementById('rail-stage');
  const bar = document.getElementById('rail-bar');
  const dotsWrap = document.getElementById('rail-dots');
  const capTitle = document.getElementById('rail-cap-title');
  const capDesc = document.getElementById('rail-cap-desc');
  const slots = Array.from(stage.querySelectorAll('.rail-slot'));
  const swings = slots.map((s) => s.querySelector('.rail-swing'));
  const turns = slots.map((s) => s.querySelector('.rail-turn'));
  const sides = slots.map((s) => s.querySelector('.rail-side'));
  const drapes = slots.map((s) => s.querySelector('.rail-drape'));
  const shades = slots.map((s) => s.querySelector('.rail-shade'));
  const shadows = slots.map((s) => s.querySelector('.rail-shadow'));
  const tags = slots.map((s) => s.querySelector('.rail-tag'));
  const sideWidths = ITEMS.map((it) => SIDE[it.kind].width);

  const n = ITEMS.length;
  const s = {
    x: new Array(n).fill(0), vx: new Array(n).fill(0), tx: new Array(n).fill(0),
    turn: new Array(n).fill(REST), vturn: new Array(n).fill(0), tturn: new Array(n).fill(REST),
    swing: new Array(n).fill(0), vswing: new Array(n).fill(0),
    tag: new Array(n).fill(0), vtag: new Array(n).fill(0),
    drag: -1, grab: 0, free: 0, last: 0, raf: 0
  };

  let size = { width: 0, h: 300, carousel: false };
  let active = null, carouselIndex = 0, playing = true, autoTimer = 0;
  let ptr = { id: -1, index: -1, x: 0, y: 0, moved: false, kind: '', swipe: 0, lastX: 0, lastT: 0, v: 0 };
  let pendingOpen = -1;

  function targets(h, width, carousel, front) {
    const feet = ITEMS.map((_, i) => footprint(h, i === front ? 0 : REST, sideWidths[i]) + h * GAP);
    if (carousel) {
      const c = front ?? 0, xs = new Array(n).fill(0);
      xs[c] = width / 2;
      for (let i = c + 1; i < n; i++) xs[i] = xs[i - 1] + (feet[i - 1] + feet[i]) / 2;
      for (let i = c - 1; i >= 0; i--) xs[i] = xs[i + 1] - (feet[i + 1] + feet[i]) / 2;
      return xs;
    }
    const total = feet.reduce((a, b) => a + b, 0);
    let cur = (width - total) / 2;
    return feet.map((f) => { const x = cur + f / 2; cur += f; return x; });
  }

  function paint(i) {
    const h = size.h, w = h * ASPECT, angle = s.turn[i];
    slots[i].style.transform = `translate3d(${(s.x[i] - w / 2).toFixed(2)}px,0,0)`;
    swings[i].style.transform = `rotate(${s.swing[i].toFixed(3)}deg)`;
    const e = clamp(1 - angle / REST, 0, 1);
    turns[i].style.transform = `perspective(${PERSPECTIVE}px) rotateY(${angle.toFixed(2)}deg)`;
    turns[i].style.opacity = clamp((e - 0.44) / 0.12, 0, 1).toFixed(3);
    sides[i].style.opacity = clamp((0.56 - e) / 0.12, 0, 1).toFixed(3);
    sides[i].style.transform = `perspective(${PERSPECTIVE}px) rotateY(${(Math.min(1, e * 2) * -84).toFixed(2)}deg)`;
    drapes[i].style.setProperty('--drape', `${clamp(-s.vswing[i] * 0.018, -5, 5).toFixed(3)}deg`);
    shades[i].style.setProperty('--shade', (1 - lambert(angle)).toFixed(3));
    shadows[i].style.transform = `translate3d(${(w * 0.05).toFixed(1)}px, ${(h * 0.035).toFixed(1)}px, 0) scaleX(${Math.max(0.12, Math.abs(Math.cos((angle * Math.PI) / 180))).toFixed(3)})`;
    if (tags[i]) tags[i].style.transform = `rotate(${(-12 + s.tag[i]).toFixed(2)}deg)`;
  }

  function step(now) {
    const dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60;
    s.last = now;
    const h = size.h, width = size.width, sdt = dt / 2;
    let busy = false;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < n; i++) {
        const before = s.vx[i];
        if (i !== s.drag) {
          const restoring = now > s.free, stiff = restoring ? 130 : 0, damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2;
          s.vx[i] = before + (-stiff * (s.x[i] - s.tx[i]) - damp * before) * sdt;
          s.x[i] += s.vx[i] * sdt;
        }
        const accel = (s.vx[i] - before) / sdt;
        s.vturn[i] += (-150 * (s.turn[i] - s.tturn[i]) - 2 * Math.sqrt(150) * 0.78 * s.vturn[i]) * sdt;
        s.turn[i] += s.vturn[i] * sdt;
        s.vswing[i] += (-24 * s.swing[i] - 2.1 * s.vswing[i] - clamp(accel, -6000, 6000) * 0.0045) * sdt;
        s.swing[i] = clamp(s.swing[i] + s.vswing[i] * sdt, -12, 12);
        s.vtag[i] += (-46 * (s.tag[i] - s.swing[i] * 0.6) - 3.4 * s.vtag[i] - s.vswing[i] * 0.9) * sdt;
        s.tag[i] = clamp(s.tag[i] + s.vtag[i] * sdt, -30, 30);
      }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < n - 1; i++) {
          const minGap = (footprint(h, s.turn[i], sideWidths[i]) + footprint(h, s.turn[i + 1], sideWidths[i + 1])) / 2 + h * 0.012;
          const overlap = minGap - (s.x[i + 1] - s.x[i]);
          if (overlap <= 0) continue;
          if (i === s.drag) s.x[i + 1] += overlap;
          else if (i + 1 === s.drag) s.x[i] -= overlap;
          else { s.x[i] -= overlap / 2; s.x[i + 1] += overlap / 2; }
        }
      }
      if (!size.carousel) {
        const edge = h * 0.06;
        const first = edge + footprint(h, s.turn[0], sideWidths[0]) / 2;
        const last = width - edge - footprint(h, s.turn[n - 1], sideWidths[n - 1]) / 2;
        if (s.x[0] < first) { s.x[0] = first; s.vx[0] = Math.abs(s.vx[0]) * 0.3; }
        if (s.x[n - 1] > last) { s.x[n - 1] = last; s.vx[n - 1] = -Math.abs(s.vx[n - 1]) * 0.3; }
      }
    }
    for (let i = 0; i < n; i++) {
      paint(i);
      if (Math.abs(s.vx[i]) > 0.4 || (now > s.free && Math.abs(s.x[i] - s.tx[i]) > 0.25) || Math.abs(s.turn[i] - s.tturn[i]) > 0.05 || Math.abs(s.swing[i]) > 0.02 || Math.abs(s.tag[i]) > 0.05) busy = true;
    }
    if (s.drag >= 0 || now < s.free) busy = true;
    if (busy) s.raf = requestAnimationFrame(step);
    else { s.raf = 0; s.last = 0; for (let i = 0; i < n; i++) { if (now > s.free) s.x[i] = s.tx[i]; s.swing[i] = 0; s.vswing[i] = 0; s.tag[i] = 0; s.vtag[i] = 0; paint(i); } }
  }

  function kick() {
    if (reduceMotion) { for (let i = 0; i < n; i++) { s.x[i] = s.tx[i]; s.turn[i] = s.tturn[i]; paint(i); } return; }
    if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(step); }
  }

  function impulse(i, amount) {
    if (!reduceMotion && i >= 0 && i < n) { s.vswing[i] += amount; kick(); }
  }

  function layoutTargets() {
    const front = size.carousel ? (active ?? carouselIndex) : active;
    const xs = targets(size.h, size.width, size.carousel, front);
    for (let i = 0; i < n; i++) {
      s.tx[i] = xs[i] + (size.carousel ? ptr.swipe : 0);
      s.tturn[i] = i === front ? 0 : REST;
    }
    kick();
  }

  function choose(idx) {
    if (active === idx) return;
    if (idx !== null) { impulse(idx - 1, -30); impulse(idx + 1, 30); carouselIndex = idx; }
    if (active !== null && active !== idx) { impulse(active - 1, 14); impulse(active + 1, -14); }
    active = idx;
    slots.forEach((sl, i) => {
      sl.style.zIndex = i === active ? '30' : String(10 + i);
      sl.toggleAttribute('data-front', i === active);
    });
    const cur = active === null ? null : ITEMS[active];
    capTitle.textContent = cur ? cur.name : 'Desliza el cursor por la barra, arrastra una percha o pulsa una prenda para girarla.';
    capDesc.textContent = cur ? cur.description : '';
    Array.from(dotsWrap.children).forEach((d, i) => d.classList.toggle('is-active', i === carouselIndex));
    layoutTargets();
  }

  function stopAuto() { playing = false; clearTimeout(autoTimer); }
  function startAuto() {
    if (!playing || reduceMotion) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      if (!playing) return;
      choose(active === null ? 0 : (active + 1) % n);
      startAuto();
    }, active === null ? 1400 : 2800);
  }

  function measure() {
    const w = stage.clientWidth;
    if (!w) return;
    const avgSide = sideWidths.reduce((a, b) => a + b, 0) / n;
    const restK = footprint(1, REST, avgSide) + GAP;
    const activeK = footprint(1, 0, avgSide) + GAP;
    const fit = (w - 24) / (n * restK + (activeK - restK));
    const carousel = fit < MIN_WIDE_H;
    const h = Math.round(carousel ? Math.min(CAROUSEL_H, Math.max(220, w * 0.86)) : Math.min(MAX_H, fit));
    const fresh = size.width === 0;
    size = { width: w, h, carousel };
    const boxW = h * ASPECT, railY = Math.round(h * 0.07) + 10, railR = Math.max(3, Math.round((RAIL_R / VB_H) * h * 10) / 10);
    stage.style.height = Math.round(railY + h + h * 0.05 + 12) + 'px';
    bar.style.top = (railY - railR) + 'px';
    bar.style.height = (railR * 2) + 'px';
    slots.forEach((sl, i) => {
      sl.style.top = (railY - (HOOK_TOP / VB_H) * h) + 'px';
      sl.style.width = boxW + 'px';
      sl.style.height = h + 'px';
      if (tags[i]) tags[i].style.top = ((32 / VB_H) * h) + 'px';
    });
    dotsWrap.hidden = !carousel;
    if (carousel && !dotsWrap.children.length) {
      dotsWrap.innerHTML = ITEMS.map((it, i) => `<button type="button" aria-label="${it.name}" class="${i === 0 ? 'is-active' : ''}"></button>`).join('');
      Array.from(dotsWrap.children).forEach((b, i) => b.addEventListener('click', () => { stopAuto(); choose(i); }));
    }
    const xs = targets(h, w, carousel, carousel ? (active ?? carouselIndex) : active);
    for (let i = 0; i < n; i++) {
      s.tx[i] = xs[i];
      if (fresh) { s.x[i] = xs[i]; s.turn[i] = REST; s.tturn[i] = REST; paint(i); }
    }
    if (fresh && !reduceMotion) {
      ITEMS.forEach((_, i) => setTimeout(() => impulse(i, 42 - i * 2.5), 150 + i * 55));
      startAuto();
    } else kick();
  }

  function nearest(cx, cy) {
    const r = stage.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
    if (y < 0 || y > size.h + 46) return null;
    let best = null, dist = Infinity;
    for (let i = 0; i < n; i++) {
      const half = footprint(size.h, s.turn[i], sideWidths[i]) / 2 + 4;
      const d = Math.abs(x - s.x[i]);
      if (d < half && d < dist) { best = i; dist = d; }
    }
    return best;
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const hit = nearest(e.clientX, e.clientY);
    pendingOpen = -1;
    ptr = { id: e.pointerId, index: hit ?? -1, x: e.clientX, y: e.clientY, moved: false, kind: e.pointerType, swipe: 0, lastX: e.clientX, lastT: performance.now(), v: 0 };
  });

  stage.addEventListener('pointermove', (e) => {
    if (ptr.id === e.pointerId) {
      const dx = e.clientX - ptr.x, now = performance.now();
      if (!ptr.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - ptr.y)) {
        ptr.moved = true; stopAuto();
        stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
        if (!size.carousel && ptr.index >= 0) {
          s.drag = ptr.index;
          s.grab = (e.clientX - stage.getBoundingClientRect().left) - s.x[ptr.index];
        }
      }
      if (ptr.moved) {
        const v = (e.clientX - ptr.lastX) / Math.max(1, now - ptr.lastT);
        ptr.v = ptr.v * 0.6 + v * 0.4; ptr.lastX = e.clientX; ptr.lastT = now;
        if (s.drag >= 0) {
          s.vx[s.drag] = ptr.v * 1000;
          s.x[s.drag] = (e.clientX - stage.getBoundingClientRect().left) - s.grab;
          s.free = now + 900; kick();
        } else if (size.carousel) {
          ptr.swipe = dx; layoutTargets();
        }
      }
      return;
    }
    if (e.pointerType !== 'mouse' || size.carousel || modal.classList.contains('is-open')) return;
    const hit = nearest(e.clientX, e.clientY);
    if (hit !== null) { stopAuto(); choose(hit); }
  });

  function endPtr(e, cancel) {
    if (ptr.id !== e.pointerId) return;
    stage.hasPointerCapture && stage.hasPointerCapture(e.pointerId) && stage.releasePointerCapture(e.pointerId);
    ptr.id = -1;
    if (s.drag >= 0) { s.drag = -1; s.free = performance.now() + 700; kick(); return; }
    if (ptr.moved && size.carousel) {
      const dx = e.clientX - ptr.x;
      const stepIdx = Math.abs(dx) > 40 || Math.abs(ptr.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      ptr.swipe = 0;
      choose(clamp((active ?? carouselIndex) + stepIdx, 0, n - 1));
      return;
    }
    if (cancel || ptr.moved || ptr.index < 0) return;
    stopAuto();
    if (ptr.kind !== 'mouse' && active !== ptr.index) choose(ptr.index);
    else pendingOpen = ptr.index;
  }

  stage.addEventListener('pointerup', (e) => endPtr(e, false));
  stage.addEventListener('pointercancel', (e) => endPtr(e, true));
  stage.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && ptr.id < 0 && !size.carousel) choose(null);
  });

  slots.forEach((sl, i) => sl.addEventListener('click', (e) => {
    const p = pendingOpen; pendingOpen = -1;
    if (e.detail === 0 || p === i) openModal(i);
  }));

  /* 3D Detail Modal */
  const mSpin = document.getElementById('rail-modal-spin');
  const mDrag = document.getElementById('rail-modal-drag');
  const mNum = document.getElementById('rail-modal-num');
  const mTitle = document.getElementById('rail-modal-title');
  const mDesc = document.getElementById('rail-modal-desc');
  const mTags = document.getElementById('rail-modal-tags');
  const mBtns = Array.from(modal.querySelectorAll('.rail-modal-sides button'));
  let mAngle = { v: 0, target: 0, vel: 0, raf: 0, last: 0, drag: false, sx: 0, sa: 0, side: 'front' };

  function spinModal() {
    const loop = (now) => {
      const dt = mAngle.last ? Math.min(0.034, (now - mAngle.last) / 1000) : 1 / 60;
      mAngle.last = now;
      mAngle.vel += (-90 * (mAngle.v - mAngle.target) - 2 * Math.sqrt(90) * 0.82 * mAngle.vel) * dt;
      mAngle.v += mAngle.vel * dt;
      mSpin.style.transform = `rotateY(${mAngle.v.toFixed(2)}deg)`;
      if (Math.abs(mAngle.v - mAngle.target) < 0.05 && Math.abs(mAngle.vel) < 0.05) { mAngle.v = mAngle.target; mSpin.style.transform = `rotateY(${mAngle.v}deg)`; mAngle.raf = 0; mAngle.last = 0; return; }
      mAngle.raf = requestAnimationFrame(loop);
    };
    if (!mAngle.raf) mAngle.raf = requestAnimationFrame(loop);
  }

  function turnModal(face) {
    mAngle.side = face;
    const base = Math.round(mAngle.v / 360) * 360;
    mAngle.target = base + (face === 'back' ? 180 : 0);
    mBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.face === face));
    spinModal();
  }

  function openModal(idx) {
    stopAuto();
    const it = ITEMS[idx];
    mNum.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    mTitle.textContent = it.name;
    mDesc.textContent = it.description;
    mTags.innerHTML = it.details.map((d) => `<li>${d}</li>`).join('');
    mSpin.innerHTML = ['front', 'back'].map((face) => `
      <div class="rail-modal-face rail-modal-face--${face}" style="--g-color:${it.color};--g-under:${mix(it.color, -0.42)}">
        ${svgHanger(face, it.kind)}
        ${svgFabric(it.kind, face, it.color, it.trim)}
      </div>
    `).join('');
    mAngle = { v: 0, target: 0, vel: 0, raf: 0, last: 0, drag: false, sx: 0, sa: 0, side: 'front' };
    mSpin.style.transform = 'rotateY(0deg)';
    mBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.face === 'front'));
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
  }

  mBtns.forEach((b) => b.addEventListener('click', () => turnModal(b.dataset.face)));
  modal.querySelector('.rail-modal-close').addEventListener('click', closeModal);
  modal.querySelector('.rail-modal-bg').addEventListener('click', closeModal);
  document.getElementById('rail-modal-cta').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });

  mDrag.addEventListener('pointerdown', (e) => {
    mAngle.drag = true; mAngle.sx = e.clientX; mAngle.sa = mAngle.v;
    cancelAnimationFrame(mAngle.raf); mAngle.raf = 0; mAngle.last = 0;
    mDrag.setPointerCapture && mDrag.setPointerCapture(e.pointerId);
  });
  mDrag.addEventListener('pointermove', (e) => {
    if (!mAngle.drag) return;
    mAngle.v = clamp(mAngle.sa + (e.clientX - mAngle.sx) * 0.45, mAngle.sa - 220, mAngle.sa + 220);
    mSpin.style.transform = `rotateY(${mAngle.v.toFixed(2)}deg)`;
  });
  mDrag.addEventListener('pointerup', () => {
    if (!mAngle.drag) return;
    mAngle.drag = false;
    const f = ((mAngle.v % 360) + 360) % 360;
    turnModal(f > 90 && f < 270 ? 'back' : 'front');
  });

  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
  window.addEventListener('resize', measure);
  measure();
})();
