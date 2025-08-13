interface CaptionSuggestion {
  text: string;
  confidence: number;
  category: 'funny' | 'sarcastic' | 'wholesome' | 'trending';
}

export async function getAICaptionSuggestions(
  imageDescription: string,
  context: string = ''
): Promise<CaptionSuggestion[]> {
  try {
    const response = await fetch('/api/ai-suggestions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageDescription,
        context,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get AI suggestions');
    }

    return await response.json();
  } catch (error) {
    console.error('Error getting AI suggestions:', error);
    // Fallback to predefined suggestions
    return getFallbackSuggestions();
  }
}

// Fallback suggestions when API fails
function getFallbackSuggestions(): CaptionSuggestion[] {
  const fallbacks = [
    { text: "When you're trying to be productive but...", confidence: 0.7, category: 'funny' as const },
    { text: "Me explaining why this makes perfect sense", confidence: 0.6, category: 'sarcastic' as const },
    { text: "Sometimes the best moments are unexpected", confidence: 0.8, category: 'wholesome' as const },
    { text: "POV: You just discovered the truth", confidence: 0.5, category: 'trending' as const },
  ];
  
  return fallbacks.sort(() => Math.random() - 0.5).slice(0, 4);
}