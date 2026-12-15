const GITHUB_USERNAME = "Aburvann";

// Light / dark theme toggle with system preference fallback & persistence
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;

function applyTheme(theme) {
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
    if (themeToggle) {
      themeToggle.textContent = "☀";
      themeToggle.setAttribute("aria-pressed", "true");
      themeToggle.title = "Switch to light mode";
    }
  } else {
    root.removeAttribute("data-theme");
    if (themeToggle) {
      themeToggle.textContent = "☾";
      themeToggle.setAttribute("aria-pressed", "false");
      themeToggle.title = "Switch to dark mode";
    }
  }
}

const savedTheme = localStorage.getItem("theme");
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
  });
}

function renderContributions(days, totalText) {
  const grid = document.getElementById("contribGrid");
  const summary = document.getElementById("contribSummary");
  if (!grid) return;

  grid.innerHTML = "";
  days.forEach((d) => {
    const cell = document.createElement("span");
    const lvl = Math.min(4, Math.max(0, d.level || 0));
    cell.className = `cell l${lvl}`;
    if (d.date) {
      cell.title = `${d.count || 0} contributions on ${d.date}`;
    }
    grid.appendChild(cell);
  });

  if (summary && totalText) {
    summary.textContent = totalText;
  }
}

function buildFallbackDays() {
  const totalDays = 52 * 7;
  const days = [];
  for (let i = 0; i < totalDays; i++) {
    days.push({ level: 0, count: 0 });
  }
  return days;
}

async function initContributions() {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`);
    if (!res.ok) throw new Error("Fetch failed");
    const data = await res.json();
    const days = (data.contributions || []).slice(-364);
    const total =
      data.total && typeof data.total.lastYear === "number"
        ? data.total.lastYear
        : days.reduce((s, d) => s + (d.count || 0), 0);
    renderContributions(days, `${total} contributions in the last year`);
  } catch {
    renderContributions(buildFallbackDays(), `View live contributions on github.com/${GITHUB_USERNAME}`);
  }
}

initContributions();
