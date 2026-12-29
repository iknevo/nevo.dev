const SCROLL_KEY = "projects-scroll-y";
const EXPANDED_KEY = "projects-expanded";

export function saveProjectListPosition(expanded: boolean) {
  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  sessionStorage.setItem(EXPANDED_KEY, expanded ? "1" : "0");
}

export function wasProjectListExpanded() {
  return typeof window !== "undefined" && sessionStorage.getItem(EXPANDED_KEY) === "1";
}

export function takeProjectListScroll() {
  const saved = sessionStorage.getItem(SCROLL_KEY);
  clearProjectListPosition();
  if (saved === null) return null;
  const scrollY = Number(saved);
  return Number.isFinite(scrollY) ? scrollY : null;
}

export function clearProjectListPosition() {
  sessionStorage.removeItem(SCROLL_KEY);
  sessionStorage.removeItem(EXPANDED_KEY);
}
