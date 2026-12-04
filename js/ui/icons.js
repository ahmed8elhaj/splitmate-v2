const paths = {
  "dashboard": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>",
  "groups": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>",
  "expenses": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M8 7h8M8 11h8M8 15h5\"/>",
  "balances": "<path d=\"M3 7h18m-5-5 5 5-5 5M21 17H3m5-5-5 5 5 5\"/>",
  "settings": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2\"/><circle cx=\"12\" cy=\"12\" r=\"8\"/>",
  "wallet": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M21 10h-5a2 2 0 0 0 0 4h5\"/>",
  "check": "<path d=\"m5 12 4 4L19 6\"/>",
  "arrow": "<path d=\"M5 12h14m-7-7 7 7-7 7\"/>",
  "more": "<circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/>",
  "food": "<path d=\"M4 3v7a3 3 0 0 0 6 0V3M7 3v18M16 3c-2 2-3 5-3 8h5V3m0 8v10\"/>",
  "transport": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"14\" rx=\"3\"/><path d=\"M4 12h16M7 18v2m10-2v2M8 15h.01M16 15h.01\"/>",
  "home": "<path d=\"m3 10 9-7 9 7v10H3zM9 20v-6h6v6\"/>",
  "shopping": "<path d=\"M4 7h16l1 14H3zM9 7V5a3 3 0 0 1 6 0v2\"/>",
  "spark": "<path d=\"m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z\"/>",
  "bolt": "<path d=\"m13 2-9 12h7l-1 8 10-12h-7z\"/>"
};

/** Decorative, local SVG icons; labels remain visible. */
export function icon(name, size = 'h-5 w-5') {
  return `<svg aria-hidden="true" class="${size} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.wallet}</svg>`;
}
