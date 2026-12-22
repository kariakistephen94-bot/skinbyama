/** Light / dark theme. Dark is the brand default; the choice is remembered in localStorage. */
export type Theme = "light" | "dark";
export const THEME_KEY = "sba-theme";
export const THEME_COLORS: Record<Theme, string> = { dark: "#1a0f07", light: "#f6efe4" };

/** Runs in <head> before the page paints, so a saved light theme never flashes dark. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"){document.documentElement.setAttribute("data-theme","light");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","${THEME_COLORS.light}")}}catch(e){}})();`;

export function applyTheme(t: Theme) {
  const root = document.documentElement;
  if (t === "light") root.setAttribute("data-theme", "light");
  else root.removeAttribute("data-theme");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[t]);
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    // private mode: the choice just isn't remembered
  }
}

export const currentTheme = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
