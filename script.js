// DOM Elements (cached)
const $ = (id) => document.getElementById(id);

// Constants
const FONTS = [
  { h: 'Playfair Display', b: 'Inter', hw: [400, 700], bw: [400, 600] },
  { h: 'Lora', b: 'Poppins', hw: [600, 700], bw: [400, 600, 700] },
  { h: 'Merriweather', b: 'Open Sans', hw: [700, 900], bw: [400, 600] },
  { h: 'Cormorant Garamond', b: 'Montserrat', hw: [600, 700], bw: [400, 700] },
  { h: 'Crimson Text', b: 'Raleway', hw: [600, 700], bw: [400, 600, 700] },
  { h: 'Spectral', b: 'Karla', hw: [600, 700], bw: [400, 700] }
];
const NAMES = ['Primary', 'Secondary', 'Accent', 'Neutral', 'Highlight'];
const TYPE_SCALE = [
  { label: 'H1', size: '3rem', px: '48px' },
  { label: 'H2', size: '2.25rem', px: '36px' },
  { label: 'H3', size: '1.875rem', px: '30px' },
  { label: 'H4', size: '1.5rem', px: '24px' },
  { label: 'Body', size: '1rem', px: '16px' },
  { label: 'Small', size: '.875rem', px: '14px' }
];
const SPACING = [
  { name: 'xs', value: '8px' },
  { name: 'sm', value: '16px' },
  { name: 'md', value: '24px' },
  { name: 'lg', value: '32px' },
  { name: 'xl', value: '48px' },
  { name: '2xl', value: '64px' }
];

// State
let palette = [];
let fontPairs = [];
let locked = [];
let colorCount = 5;
let fontPairCount = 1;
const cache = new Map();

// Helpers
const randCol = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();

// Get contrasting text color (black or white) based on background
const getContrastColor = (hexColor) => {
  const {r, g, b} = toRGB(hexColor);
  // Calculate relative luminance using WCAG formula
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#0a0a0a' : '#ffffff';
};

// Get readable color variant (ensure good contrast)
const getReadableColor = (hexColor, forBackground = '#ffffff') => {
  const {h, s, l} = toHSL(hexColor);
  const bgLum = toHSL(forBackground).l;
  
  // If background is light and color is light, darken it
  if (bgLum > 70 && l > 60) return toHex(h, s, 35);
  // If background is dark and color is dark, lighten it
  if (bgLum < 30 && l < 40) return toHex(h, s, 75);
  return hexColor;
};

const copy = (t) => navigator.clipboard.writeText(t).then(() => show(`Copied ${t}`));

const show = (m) => {
  const toast = $('toast');
  const msg = $('toast-message');
  msg.textContent = m;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
};

// Harmony Generators with advanced algorithms
const genRand = () => {
  const colors = [];
  for (let i = 0; i < colorCount; i++) {
    if (locked[i] && palette[i]) {
      colors.push(palette[i]);
    } else {
      const h = Math.floor(Math.random() * 360);
      const s = 50 + Math.floor(Math.random() * 40);
      const l = 35 + Math.floor(Math.random() * 40);
      colors.push(toHex(h, s, l));
    }
  }
  return colors;
};

const genMono = () => {
  const base = locked[0] && palette[0] ? palette[0] : randCol();
  const {h, s, l} = toHSL(base);
  const colors = [base];
  const step = Math.floor(80 / (colorCount - 1));
  
  for (let i = 1; i < colorCount; i++) {
    const newL = Math.max(10, Math.min(90, l + (i - Math.floor(colorCount / 2)) * step));
    colors.push(toHex(h, s, newL));
  }
  return colors;
};

const genAnalog = () => {
  const base = locked[Math.floor(colorCount / 2)] && palette[Math.floor(colorCount / 2)] ? 
    palette[Math.floor(colorCount / 2)] : randCol();
  const {h, s, l} = toHSL(base);
  const colors = [];
  const angleStep = 30;
  const start = -Math.floor(colorCount / 2) * angleStep;
  
  for (let i = 0; i < colorCount; i++) {
    const newH = (h + start + i * angleStep + 360) % 360;
    colors.push(toHex(newH, s, l));
  }
  return colors;
};

const genComp = () => {
  const base = locked[0] && palette[0] ? palette[0] : randCol();
  const {h, s, l} = toHSL(base);
  const comp = (h + 180) % 360;
  const colors = [base];
  
  for (let i = 1; i < colorCount; i++) {
    const useComp = i % 2 === 1;
    const baseH = useComp ? comp : h;
    const offset = Math.floor(i / 2) * 15;
    const newL = Math.max(20, Math.min(80, l + (i % 2 === 0 ? offset : -offset)));
    colors.push(toHex(baseH, s, newL));
  }
  return colors;
};

const genTriad = () => {
  const base = locked[0] && palette[0] ? palette[0] : randCol();
  const {h, s, l} = toHSL(base);
  const angles = [h, (h + 120) % 360, (h + 240) % 360];
  const colors = [];
  
  for (let i = 0; i < colorCount; i++) {
    const angle = angles[i % 3];
    const variation = Math.floor(i / 3) * 20;
    const newL = Math.max(20, Math.min(80, l + (i % 2 === 0 ? variation : -variation)));
    colors.push(toHex(angle, s, newL));
  }
  return colors;
};

// Color Conversions
const toRGB = (hex) => {
  if (cache.has(hex + 'rgb')) return cache.get(hex + 'rgb');
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const result = { r, g, b };
  cache.set(hex + 'rgb', result);
  return result;
};

const toHSL = (hex) => {
  if (cache.has(hex + 'hsl')) return cache.get(hex + 'hsl');
  let { r, g, b } = toRGB(hex);
  r /= 255; g /= 255; b /= 255;
  
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) / 6 :
        max === g ? ((b - r) / d + 2) / 6 :
        ((r - g) / d + 4) / 6;
  }
  
  const result = { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  cache.set(hex + 'hsl', result);
  return result;
};

const toHex = (h, s, l) => {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);
  
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
};

// Render with enhanced color interactions
function render() {
  const pal = $('palette-container');
  const frag = document.createDocumentFragment();
  
  palette.forEach((c, i) => {
    const rgb = toRGB(c);
    const hsl = toHSL(c);
    const textColor = getContrastColor(c);
    
    const box = document.createElement('div');
    box.className = 'color-box';
    box.style.setProperty('--hover-color', c);
    box.innerHTML = `
      <div class="color" style="background:${c}" data-c="${c}">
        <span class="color-overlay" style="color:${textColor}">${NAMES[i]}</span>
      </div>
      <div class="color-info">
        <div class="color-name" style="color:${c}">${NAMES[i]}</div>
        <div class="hex-value">${c}</div>
        <div class="color-values">
          <span class="color-value">RGB(${rgb.r},${rgb.g},${rgb.b})</span>
        </div>
        <div class="color-values">
          <span class="color-value">HSL(${hsl.h}°,${hsl.s}%,${hsl.l}%)</span>
        </div>
        <div class="color-actions">
          <button class="copy-btn" data-c="${c}" style="color:${c}"><i class="ri-file-copy-line"></i></button>
          <button class="lock-btn ${locked[i]?'locked':''}" data-i="${i}" style="color:${c}">
            <i class="ri-lock-${locked[i]?'':'un'}lock-line"></i>
          </button>
        </div>
      </div>
    `;
    
    const colorDiv = box.querySelector('.color');
    colorDiv.onclick = () => copy(c);
    
    // Add hover effect showing color name
    colorDiv.addEventListener('mouseenter', function() {
      this.querySelector('.color-overlay').style.opacity = '1';
    });
    colorDiv.addEventListener('mouseleave', function() {
      this.querySelector('.color-overlay').style.opacity = '0';
    });
    
    box.querySelector('.copy-btn').onclick = () => copy(c);
    box.querySelector('.lock-btn').onclick = function() {
      locked[i] = !locked[i];
      this.classList.toggle('locked');
      this.querySelector('i').className = `ri-lock-${locked[i]?'':'un'}lock-line`;
    };
    
    frag.appendChild(box);
  });
  
  pal.innerHTML = '';
  pal.appendChild(frag);
}

// Update Guidelines with interactive colors and dynamic data
const updateGuide = () => {
  // Color roles
  $('color-roles').innerHTML = palette.map((c, i) => `
    <div class="role-item" style="--item-color:${c}">
      <div class="role-color" style="background:${c};border-color:${c}"></div>
      <div class="role-info">
        <span class="role-name" style="color:${c}">${NAMES[i] || `Color ${i + 1}`}</span>
        <span class="role-hex">${c}</span>
      </div>
    </div>
  `).join('');
  
  // Type scale - show based on color count
  const scaleItems = TYPE_SCALE.slice(0, Math.min(6, colorCount + 1));
  $('type-scale').innerHTML = scaleItems.map((item, i) => `
    <div class="scale-item" style="border-left:3px solid ${palette[i % palette.length]}">
      <span class="scale-label" style="color:${palette[i % palette.length]}">${item.label}</span>
      <span class="scale-value">${item.px}</span>
    </div>
  `).join('');
  
  // Spacing system - show based on color count
  const spacingItems = SPACING.slice(0, Math.min(6, colorCount + 1));
  $('spacing-system').innerHTML = spacingItems.map((item, i) => `
    <div class="spacing-item">
      <div class="spacing-visual" style="width:${item.value};background:${palette[i % palette.length]}"></div>
      <span style="color:${palette[i % palette.length]};font-weight:700">${item.value}</span>
      <span style="color:var(--gray-600);font-size:.75rem">(${item.name})</span>
    </div>
  `).join('');
};

// Update Font with brand colors and multiple pairs
const updateFont = () => {
  const container = $('font-pairing');
  container.innerHTML = '';
  
  const samples = [
    'Design Excellence',
    'Creative Vision',
    'Bold Innovation',
    'Modern Aesthetic',
    'Premium Quality',
    'Elegant Typography'
  ];
  
  fontPairs.forEach((f, idx) => {
    const headText = samples[Math.floor(Math.random() * samples.length)];
    const primaryColor = palette[idx % palette.length] || '#fbbf24';
    const accentColor = palette[(idx + 2) % palette.length] || '#eab308';
    const neutralColor = palette[Math.min(3, palette.length - 1)] || '#525252';
    
    const card = document.createElement('div');
    card.className = 'font-pair-card';
    card.innerHTML = `
      <div class="font-card">
        <div class="font-label">Display</div>
        <div class="font-name">${f.h}</div>
        <h1 class="heading-sample" style="font-family:'${f.h}',serif;color:${primaryColor};border-bottom:4px solid ${accentColor};padding-bottom:12px;display:inline-block">
          ${headText}
        </h1>
        <div class="font-weights">
          ${f.hw.map((w, i) => `<span class="weight-tag" style="background:${i % 2 === 0 ? primaryColor : accentColor};color:${getContrastColor(i % 2 === 0 ? primaryColor : accentColor)}">${w}</span>`).join('')}
        </div>
      </div>
      <div class="font-card">
        <div class="font-label">Body</div>
        <div class="font-name">${f.b}</div>
        <p class="body-sample" style="font-family:'${f.b}',sans-serif;color:${getReadableColor(neutralColor, '#ffffff')}">
          Typography is the art and technique of arranging type to make written language legible, readable and appealing when displayed.
        </p>
        <div class="font-weights">
          ${f.bw.map((w, i) => `<span class="weight-tag" style="background:${i % 2 === 0 ? accentColor : primaryColor};color:${getContrastColor(i % 2 === 0 ? accentColor : primaryColor)}">${w}</span>`).join('')}
        </div>
      </div>
    `;
    container.appendChild(card);
  });
};

// Generate Palette
function generate() {
  const harm = $('harmony-select');
  const badge = $('harmony-badge');
  const colorCountEl = $('color-count');
  const fontCountEl = $('font-count');
  
  colorCount = parseInt(colorCountEl.value);
  fontPairCount = parseInt(fontCountEl.value);
  locked = Array(colorCount).fill(false);
  
  const h = harm.value;
  badge.textContent = h.charAt(0).toUpperCase() + h.slice(1);
  
  const funcs = {
    monochromatic: genMono,
    analogous: genAnalog,
    complementary: genComp,
    triadic: genTriad,
    default: genRand
  };
  
  palette = (funcs[h] || funcs.default)();
  
  // Generate random font pairs
  fontPairs = [];
  const usedIndices = new Set();
  for (let i = 0; i < fontPairCount; i++) {
    let idx;
    do {
      idx = Math.floor(Math.random() * FONTS.length);
    } while (usedIndices.has(idx) && usedIndices.size < FONTS.length);
    usedIndices.add(idx);
    fontPairs.push(FONTS[idx]);
  }
  
  render();
  updateGuide();
  updateFont();
}

// Export
function exportCSS() {
  const f = FONTS[font_idx];
  const css = `/* Brand Guide - ${new Date().toLocaleDateString()} */\n:root{\n  --primary:${palette[0]};\n  --secondary:${palette[1]};\n  --accent:${palette[2]};\n  --neutral:${palette[3]};\n  --highlight:${palette[4]};\n  --font-h:'${f.h}',serif;\n  --font-b:'${f.b}',sans-serif;\n  --text-xs:.75rem;\n  --text-sm:.875rem;\n  --text-base:1rem;\n  --text-lg:1.125rem;\n  --text-xl:1.25rem;\n  --text-2xl:1.5rem;\n  --text-3xl:1.875rem;\n  --text-4xl:2.25rem;\n  --text-5xl:3rem;\n  --space-xs:8px;\n  --space-sm:16px;\n  --space-md:24px;\n  --space-lg:32px;\n  --space-xl:48px;\n  --r-sm:4px;\n  --r-md:8px;\n  --r-lg:12px;\n}\nh1,h2,h3,h4,h5,h6{font-family:var(--font-h);color:var(--primary);font-weight:700;line-height:1.2}\nh1{font-size:var(--text-5xl)}\nh2{font-size:var(--text-4xl)}\nh3{font-size:var(--text-3xl)}\nbody{font-family:var(--font-b);font-size:var(--text-base);line-height:1.6;color:var(--neutral)}\n.text-primary{color:var(--primary)}\n.bg-primary{background:var(--primary)}`;
  
  navigator.clipboard.writeText(css).then(() => show('CSS exported!'));
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  const gen = $('generate-btn');
  const exp = $('export-btn');
  const harm = $('harmony-select');
  const font = $('font-refresh');
  const colorCountEl = $('color-count');
  const fontCountEl = $('font-count');
  
  // Events
  gen.addEventListener('click', generate);
  exp.addEventListener('click', exportCSS);
  harm.addEventListener('change', generate);
  colorCountEl.addEventListener('change', generate);
  fontCountEl.addEventListener('change', generate);
  font.addEventListener('click', () => {
    // Regenerate random font pairs
    const usedIndices = new Set();
    fontPairs = [];
    for (let i = 0; i < fontPairCount; i++) {
      let idx;
      do {
        idx = Math.floor(Math.random() * FONTS.length);
      } while (usedIndices.has(idx) && usedIndices.size < FONTS.length);
      usedIndices.add(idx);
      fontPairs.push(FONTS[idx]);
    }
    updateFont();
  });
  
  // Initial generation
  generate();
}, { once: true });
