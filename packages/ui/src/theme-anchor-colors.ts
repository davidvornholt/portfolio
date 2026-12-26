/**
 * Raw hex mirrors of the theme anchors in `theme.css`, for
 * contexts that cannot resolve CSS variables (Open Graph image generation,
 * the Shiki syntax theme, browser theme-color). Values are the sRGB
 * conversion of the canonical oklch tokens; when a token changes there,
 * update its mirror here.
 */
export const themeAnchorColors = {
  paper100: '#fafafa',
  paper200: '#f0f0f1',
  ink900: '#0f0f11',
  ink600: '#4f5053',
  ink200: '#aaabad',
} as const;
