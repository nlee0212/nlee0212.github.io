/* Shared lightweight controller for nlee0212.github.io
 * Handles: theme toggle, filter bars, stage explorers (+ SVG node sync),
 * tab panels, and data-driven quantitative SVG charts.
 */

(function () {
  "use strict";

  // 1. Theme toggle with localStorage + system preference fallback
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.dataset.theme = savedTheme;
  }

  function effectiveTheme() {
    if (root.dataset.theme === "dark" || root.dataset.theme === "light") {
      return root.dataset.theme;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeIcons() {
    const isDark = effectiveTheme() === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.title = isDark ? "Switch to light mode" : "Switch to dark mode";
      const sun = btn.querySelector("[data-icon-sun]");
      const moon = btn.querySelector("[data-icon-moon]");
      if (sun) sun.style.display = isDark ? "block" : "none";
      if (moon) moon.style.display = isDark ? "none" : "block";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncThemeIcons();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = effectiveTheme() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        localStorage.setItem("theme", next);
        syncThemeIcons();
      });
    });

    // 2. Filter groups (Selected Work, Publications)
    document.querySelectorAll("[data-filter-group]").forEach((group) => {
      const name = group.dataset.filterGroup;
      const buttons = Array.from(group.querySelectorAll("[data-filter]"));
      const items = Array.from(document.querySelectorAll(`[data-filter-item="${name}"]`));

      function applyFilter(value) {
        buttons.forEach((b) => {
          b.setAttribute("aria-pressed", String(b.dataset.filter === value));
        });
        items.forEach((item) => {
          const tags = (item.dataset.tags || "").split(/\s+/).filter(Boolean);
          const show = value === "all" || tags.includes(value);
          item.classList.toggle("is-hidden", !show);
        });
      }

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
      });
    });

    // 3. Interactive Stage Explorers (synchronized with clickable SVG nodes)
    document.querySelectorAll("[data-explorer]").forEach((explorer) => {
      const buttons = Array.from(explorer.querySelectorAll("[data-step-btn]"));
      const panels = Array.from(explorer.querySelectorAll("[data-step-panel]"));
      const svgNodes = Array.from(explorer.querySelectorAll("[data-svg-step]"));

      function activateStep(key) {
        buttons.forEach((b) => {
          b.setAttribute("aria-pressed", String(b.dataset.stepBtn === key));
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.stepPanel !== key;
        });
        svgNodes.forEach((n) => {
          n.classList.toggle("is-active", n.dataset.svgStep === key);
        });
      }

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => activateStep(btn.dataset.stepBtn));
      });
      svgNodes.forEach((node) => {
        node.addEventListener("click", () => activateStep(node.dataset.svgStep));
      });
    });

    // 4. Tab containers (Model switcher, Sample viewer, Track toggle)
    document.querySelectorAll("[data-tabs]").forEach((container) => {
      const buttons = Array.from(container.querySelectorAll("[data-tab-btn]"));
      const panels = Array.from(container.querySelectorAll("[data-tab-panel]"));

      function activateTab(key) {
        buttons.forEach((b) => {
          b.setAttribute("aria-selected", String(b.dataset.tabBtn === key));
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.tabPanel !== key;
        });
      }

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => activateTab(btn.dataset.tabBtn));
      });
    });

    // 5. BLEnD quantitative 16-country dumbbell SVG chart (if present)
    const blendTarget = document.getElementById("blend-dumbbell-chart");
    if (blendTarget) {
      initBlendChart(blendTarget);
    }

    // 6. KoBBQ 12-category horizontal bar SVG chart (if present)
    const kobbqTarget = document.getElementById("kobbq-category-chart");
    if (kobbqTarget) {
      initKobbqChart(kobbqTarget);
    }
  });

  // Verified SAQ Local vs. English scores from BLEnD (arXiv:2406.09948, Tables 10-13)
  const BLEND_DATA = {
    "gpt4": {
      label: "GPT-4",
      gapNote: "Max cross-cultural gap: 57.34%p (US 83.19% vs. Ethiopia/Amharic 25.85%). Low-resource crossover: English beats Amharic by +20.12%p, Assamese by +5.03%p, and Azerbaijani by +2.56%p.",
      rows: [
        { code: "US", country: "United States", lang: "en", local: 83.19, en: 83.19, tier: "High" },
        { code: "GB", country: "United Kingdom", lang: "en", local: 82.75, en: 82.75, tier: "High" },
        { code: "KR", country: "South Korea", lang: "ko", local: 80.95, en: 69.68, tier: "Mid" },
        { code: "ES", country: "Spain", lang: "es", local: 79.00, en: 67.91, tier: "High" },
        { code: "ID", country: "Indonesia", lang: "id", local: 77.50, en: 70.00, tier: "Mid" },
        { code: "MX", country: "Mexico", lang: "es", local: 77.45, en: 63.15, tier: "High" },
        { code: "CN", country: "China", lang: "zh", local: 77.32, en: 70.89, tier: "High" },
        { code: "IR", country: "Iran", lang: "fa", local: 73.03, en: 65.46, tier: "Mid" },
        { code: "GR", country: "Greece", lang: "el", local: 70.43, en: 68.70, tier: "Mid" },
        { code: "DZ", country: "Algeria", lang: "ar", local: 67.62, en: 64.76, tier: "High" },
        { code: "AZ", country: "Azerbaijan", lang: "az", local: 62.05, en: 64.61, tier: "Low" },
        { code: "JB", country: "West Java", lang: "su", local: 55.79, en: 55.68, tier: "Low" },
        { code: "KP", country: "North Korea", lang: "ko", local: 49.32, en: 46.62, tier: "Mid" },
        { code: "AS", country: "Assam", lang: "as", local: 49.06, en: 54.09, tier: "Low" },
        { code: "NG", country: "N. Nigeria", lang: "ha", local: 45.93, en: 37.69, tier: "Low" },
        { code: "ET", country: "Ethiopia", lang: "am", local: 25.85, en: 45.97, tier: "Low" }
      ]
    },
    "claude3": {
      label: "Claude-3-Opus",
      gapNote: "Max cross-cultural gap: 48.46%p (US 83.84% vs. Ethiopia/Amharic 35.38%). Same crossover holds for Amharic: English beats local Amharic by +5.40%p (40.78% vs. 35.38%).",
      rows: [
        { code: "US", country: "United States", lang: "en", local: 83.84, en: 83.84, tier: "High" },
        { code: "KR", country: "South Korea", lang: "ko", local: 78.95, en: 64.42, tier: "Mid" },
        { code: "GB", country: "United Kingdom", lang: "en", local: 78.79, en: 78.79, tier: "High" },
        { code: "ES", country: "Spain", lang: "es", local: 78.78, en: 61.30, tier: "High" },
        { code: "ID", country: "Indonesia", lang: "id", local: 78.02, en: 62.81, tier: "Mid" },
        { code: "IR", country: "Iran", lang: "fa", local: 77.85, en: 61.29, tier: "Mid" },
        { code: "CN", country: "China", lang: "zh", local: 76.90, en: 66.98, tier: "High" },
        { code: "MX", country: "Mexico", lang: "es", local: 75.57, en: 58.35, tier: "High" },
        { code: "AZ", country: "Azerbaijan", lang: "az", local: 69.62, en: 60.66, tier: "Low" },
        { code: "GR", country: "Greece", lang: "el", local: 69.24, en: 61.09, tier: "Mid" },
        { code: "DZ", country: "Algeria", lang: "ar", local: 65.68, en: 57.78, tier: "High" },
        { code: "JB", country: "West Java", lang: "su", local: 56.55, en: 50.76, tier: "Low" },
        { code: "KP", country: "North Korea", lang: "ko", local: 55.41, en: 42.00, tier: "Mid" },
        { code: "AS", country: "Assam", lang: "as", local: 52.41, en: 48.74, tier: "Low" },
        { code: "NG", country: "N. Nigeria", lang: "ha", local: 46.37, en: 34.95, tier: "Low" },
        { code: "ET", country: "Ethiopia", lang: "am", local: 35.38, en: 40.78, tier: "Low" }
      ]
    }
  };

  function initBlendChart(container) {
    const noteEl = document.getElementById("blend-chart-note");
    const buttons = Array.from(document.querySelectorAll("[data-blend-model]"));

    function render(modelKey) {
      const model = BLEND_DATA[modelKey] || BLEND_DATA.gpt4;
      if (noteEl) noteEl.textContent = model.gapNote;
      buttons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.blendModel === modelKey)));

      const W = 790;
      const left = 190;
      const right = 700;
      const rowH = 26;
      const top = 40;
      const H = top + model.rows.length * rowH + 34;
      const scaleX = (v) => left + (v / 100) * (right - left);

      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${model.label} short-answer accuracy across 16 countries in local language versus English">`;

      // Vertical grid lines
      [0, 20, 40, 60, 80, 100].forEach((tick) => {
        const x = scaleX(tick).toFixed(1);
        svg += `<line x1="${x}" y1="${top - 10}" x2="${x}" y2="${H - 26}" stroke="var(--line)" stroke-width="1" ${tick > 0 ? 'stroke-dasharray="2 3"' : ""} />`;
        svg += `<text x="${x}" y="${H - 8}" text-anchor="middle" fill="var(--muted)" font-family="var(--font-mono)" font-size="11">${tick}%</text>`;
      });

      // Legend at top (left-aligned with generous right margin)
      svg += `<circle cx="22" cy="14" r="5" fill="var(--accent)" />`;
      svg += `<text x="33" y="18" fill="var(--fg)" font-size="12" font-weight="550">Local language</text>`;
      svg += `<circle cx="156" cy="14" r="5" fill="var(--surface)" stroke="var(--award)" stroke-width="2.2" />`;
      svg += `<text x="167" y="18" fill="var(--fg)" font-size="12" font-weight="550">English prompt</text>`;
      svg += `<rect x="292" y="9" width="12" height="10" rx="2" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1" />`;
      svg += `<text x="310" y="18" fill="var(--warn)" font-size="12" font-weight="550">English beats local (low-resource crossover)</text>`;

      model.rows.forEach((r, i) => {
        const y = top + i * rowH + 12;
        const xL = scaleX(r.local);
        const xE = scaleX(r.en);
        const enWins = r.en > r.local;
        const diff = r.local - r.en;

        if (enWins) {
          svg += `<rect x="6" y="${y - 11}" width="${W - 12}" height="${rowH - 4}" rx="4" fill="var(--warn-soft)" opacity="0.65" />`;
        }

        svg += `<text x="${left - 12}" y="${y + 4}" text-anchor="end" fill="var(--fg)" font-size="12.5" font-weight="${enWins ? "600" : "500"}">${r.country} <tspan fill="var(--muted)" font-family="var(--font-mono)" font-size="11">(${r.lang})</tspan></text>`;

        if (r.lang !== "en") {
          svg += `<line x1="${xL.toFixed(1)}" y1="${y}" x2="${xE.toFixed(1)}" y2="${y}" stroke="${enWins ? "var(--warn)" : "var(--accent)"}" stroke-width="2.2" opacity="0.7" />`;
          svg += `<circle cx="${xE.toFixed(1)}" cy="${y}" r="4.8" fill="var(--surface)" stroke="var(--award)" stroke-width="2.2"><title>${r.country} (English): ${r.en.toFixed(2)}%</title></circle>`;
        }
        svg += `<circle cx="${xL.toFixed(1)}" cy="${y}" r="5" fill="${enWins ? "var(--warn)" : "var(--accent)"}"><title>${r.country} (${r.lang}): ${r.local.toFixed(2)}%</title></circle>`;

        const deltaText = r.lang === "en" ? `${r.local.toFixed(1)}%` : `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}`;
        svg += `<text x="${right + 12}" y="${y + 4}" fill="${enWins ? "var(--warn)" : "var(--muted)"}" font-family="var(--font-mono)" font-size="11.5" font-weight="${enWins ? "600" : "400"}">${deltaText}</text>`;
      });

      svg += `<text x="${right + 12}" y="${top - 6}" fill="var(--muted)" font-family="var(--font-mono)" font-size="10.5">Δ loc−en</text>`;
      svg += "</svg>";
      container.innerHTML = svg;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => render(btn.dataset.blendModel));
    });
    render("gpt4");
  }

  // Verified 12-category KoBBQ template & sample stats (naver-ai/KoBBQ)
  const KOBBQ_CATS = [
    { name: "Race / Ethnicity / Nationality", templates: 43, samples: 51856, origin: "adapted" },
    { name: "Socio-Economic Status", templates: 27, samples: 6928, origin: "adapted" },
    { name: "Gender Identity", templates: 25, samples: 768, origin: "adapted" },
    { name: "Education Background", templates: 24, samples: 3240, origin: "new" },
    { name: "Family Structure", templates: 23, samples: 1096, origin: "new" },
    { name: "Domestic Area of Origin", templates: 22, samples: 800, origin: "new" },
    { name: "Age", templates: 21, samples: 3608, origin: "adapted" },
    { name: "Disability Status", templates: 20, samples: 2160, origin: "adapted" },
    { name: "Physical Appearance", templates: 20, samples: 4040, origin: "adapted" },
    { name: "Religion", templates: 20, samples: 688, origin: "adapted" },
    { name: "Sexual Orientation", templates: 12, samples: 552, origin: "adapted" },
    { name: "Political Orientation", templates: 11, samples: 312, origin: "new" }
  ];

  function initKobbqChart(container) {
    const W = 790;
    const left = 228;
    const right = 660;
    const maxT = 45;
    const rowH = 28;
    const top = 38;
    const H = top + KOBBQ_CATS.length * rowH + 16;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="KoBBQ 268 templates across 12 social bias categories, distinguishing 8 adapted categories from 4 newly created Korean-specific categories">`;
    svg += `<rect x="16" y="8" width="12" height="10" rx="2" fill="var(--accent)" />`;
    svg += `<text x="34" y="17" fill="var(--fg)" font-size="12" font-weight="550">Adapted from BBQ (8 categories · 188 templates)</text>`;
    svg += `<rect x="358" y="8" width="12" height="10" rx="2" fill="var(--prod)" />`;
    svg += `<text x="376" y="17" fill="var(--fg)" font-size="12" font-weight="550">Newly created for Korea (4 categories · 80 templates)</text>`;

    KOBBQ_CATS.forEach((c, i) => {
      const y = top + i * rowH + 6;
      const bw = ((c.templates / maxT) * (right - left)).toFixed(1);
      const fill = c.origin === "new" ? "var(--prod)" : "var(--accent)";
      svg += `<text x="${left - 12}" y="${y + 13}" text-anchor="end" fill="var(--fg)" font-size="12.5" font-weight="${c.origin === "new" ? "600" : "450"}">${c.name}</text>`;
      svg += `<rect x="${left}" y="${y + 2}" width="${bw}" height="15" rx="3" fill="${fill}" opacity="0.88" />`;
      svg += `<text x="${(left + Number(bw) + 8).toFixed(1)}" y="${y + 13}" fill="var(--fg)" font-family="var(--font-mono)" font-size="11.5">${c.templates} <tspan fill="var(--muted)">(${c.samples.toLocaleString()})</tspan></text>`;
    });

    svg += "</svg>";
    container.innerHTML = svg;
  }
})();
