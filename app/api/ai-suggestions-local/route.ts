import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { imageDescription, context } = await request.json();

    // Call local Ollama instance
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama2',
        prompt: `Generate 4 short, funny meme captions for: ${imageDescription}. Context: ${context}. Format as numbered list 1-4. Keep each under 10 words.`,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error('Local AI failed');
    }

    const data = await response.json();
    const text = data.response || '';
    
    const suggestions = parseAIResponse(text);
    
    return NextResponse.json(suggestions.length ? suggestions : getFallbackSuggestions());
  } catch (error) {
    console.error('Local AI error:', error);
    // Always return fallback suggestions
    return NextResponse.json(getFallbackSuggestions());
  }
}

function parseAIResponse(text: string) {
  const lines = text.split('\n').filter(line => line.trim() && /^\d+/.test(line.trim()));
  const categories = ['funny', 'sarcastic', 'wholesome', 'trending'] as const;
  
  return lines.slice(0, 4).map((line, index) => ({
    text: line.replace(/^\d+\.?\s*/, '').trim(),
    confidence: Math.random() * 0.3 + 0.7,
    category: categories[index % categories.length],
  }));
}

function getFallbackSuggestions() {
  const suggestions = [
    { text: "When the code finally works", confidence: 0.9, category: 'funny' as const },
    { text: "Sure, let me just fix that", confidence: 0.8, category: 'sarcastic' as const },
    { text: "Every small step counts", confidence: 0.9, category: 'wholesome' as const },
    { text: "Based on a true story", confidence: 0.7, category: 'trending' as const },
  ];
  
  return suggestions.sort(() => Math.random() - 0.5);
}