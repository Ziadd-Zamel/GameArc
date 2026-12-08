export const SITE = {
  name: "GameArc",
  brand: {
    // Reversed (white + lime): for navy / dark backgrounds
    reversed: {
      stacked: "/brand/logo-stacked-reversed.png",
      icon: "/brand/icon-reversed.png",
      wordmark: "/brand/wordmark-reversed.png",
    },
    // Positive (navy + lime): for light backgrounds. Generated from the reversed files until the designer's originals arrive
    positive: {
      stacked: "/brand/logo-stacked.png",
      icon: "/brand/icon.png",
      wordmark: "/brand/wordmark.png",
    },
  },
} as const;
