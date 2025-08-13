export const memeTemplates = {
  emotions: [
    "When you finally understand the assignment",
    "That moment when everything clicks",
    "Me trying to adult responsibly",
    "When the weekend is finally here",
    "Pretending to be productive",
  ],
  
  tech: [
    "When your code works on the first try",
    "404: Motivation not found",
    "Git commit -m 'fixes everything'",
    "When the deploy actually works",
    "Debugging be like...",
  ],
  
  crypto: [
    "When you buy the dip and it keeps dipping",
    "HODL gang rise up",
    "Wen moon? Now moon!",
    "Diamond hands activated",
    "Not financial advice, but...",
  ],
  
  general: [
    "Based on a true story",
    "No thoughts, head empty",
    "This is fine",
    "Choose your fighter",
    "POV: You're the main character",
  ]
};

export function getSmartFallbacks(context?: string): CaptionSuggestion[] {
  let pool = memeTemplates.general;
  
  if (context?.toLowerCase().includes('code') || context?.toLowerCase().includes('tech')) {
    pool = memeTemplates.tech;
  } else if (context?.toLowerCase().includes('crypto') || context?.toLowerCase().includes('blockchain')) {
    pool = memeTemplates.crypto;
  } else if (context?.toLowerCase().includes('happy') || context?.toLowerCase().includes('sad')) {
    pool = memeTemplates.emotions;
  }
  
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const categories = ['funny', 'sarcastic', 'wholesome', 'trending'] as const;
  
  return shuffled.slice(0, 4).map((text, index) => ({
    text,
    confidence: Math.random() * 0.3 + 0.6,
    category: categories[index % categories.length],
  }));
}