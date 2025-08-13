import { NextRequest, NextResponse } from 'next/server';

// Multiple free API implementations
export async function POST(request: NextRequest) {
  try {
    const { imageDescription, context } = await request.json();

    // Try different free APIs in order
    let suggestions = await tryHuggingFace(imageDescription, context);
    
    if (!suggestions.length) {
      suggestions = await tryGroqFree(imageDescription, context);
    }
    
    if (!suggestions.length) {
      suggestions = await tryCohereFree(imageDescription, context);
    }
    
    if (!suggestions.length) {
      suggestions = await tryGeminiFree(imageDescription, context);
    }
    
    // Final fallback
    if (!suggestions.length) {
      suggestions = getFallbackSuggestions();
    }

    return NextResponse.json(suggestions);
  } catch (error) {
    console.error('AI suggestions error:', error);
    return NextResponse.json(getFallbackSuggestions());
  }
}

// 1. Hugging Face Inference API (FREE)
async function tryHuggingFace(imageDescription: string, context: string) {
  try {
    const prompt = `Generate 4 funny meme captions for: ${imageDescription}. Context: ${context}. Make them short and punchy. Format as numbered list.`;
    
    const response = await fetch(
      'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
      {
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 100,
            temperature: 0.8,
            do_sample: true,
          },
        }),
      }
    );

    if (!response.ok) throw new Error('Hugging Face API failed');

    const data = await response.json();
    const text = data[0]?.generated_text || '';
    
    return parseAIResponse(text);
  } catch (error) {
    console.error('Hugging Face failed:', error);
    return [];
  }
}

// 2. Groq Free Tier (70B model, very fast)
async function tryGroqFree(imageDescription: string, context: string) {
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'Generate 4 short, funny meme captions. Be creative and punchy. Number them 1-4.',
          },
          {
            role: 'user',
            content: `Image: ${imageDescription}. Context: ${context}`,
          },
        ],
        model: 'llama3-70b-8192', // Free tier
        max_tokens: 150,
        temperature: 0.8,
      }),
    });

    if (!response.ok) throw new Error('Groq API failed');

    const data = await response.json();
    const text = data.choices[0]?.message?.content || '';
    
    return parseAIResponse(text);
  } catch (error) {
    console.error('Groq failed:', error);
    return [];
  }
}

// 3. Cohere Free Tier
async function tryCohereFree(imageDescription: string, context: string) {
  try {
    const response = await fetch('https://api.cohere.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_COHERE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'command-light', // Free tier
        prompt: `Create 4 funny meme captions for this scenario: ${imageDescription}. Context: ${context}. Make them numbered and short.`,
        max_tokens: 100,
        temperature: 0.8,
      }),
    });

    if (!response.ok) throw new Error('Cohere API failed');

    const data = await response.json();
    const text = data.generations[0]?.text || '';
    
    return parseAIResponse(text);
  } catch (error) {
    console.error('Cohere failed:', error);
    return [];
  }
}

// 4. Google Gemini Free Tier
async function tryGeminiFree(imageDescription: string, context: string) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate 4 short, funny meme captions for: ${imageDescription}. Context: ${context}. Format as numbered list 1-4.`
            }]
          }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 150,
          },
        }),
      }
    );

    if (!response.ok) throw new Error('Gemini API failed');

    const data = await response.json();
    const text = data.candidates[0]?.content?.parts[0]?.text || '';
    
    return parseAIResponse(text);
  } catch (error) {
    console.error('Gemini failed:', error);
    return [];
  }
}

function parseAIResponse(text: string) {
  const lines = text.split('\n').filter(line => line.trim());
  const categories = ['funny', 'sarcastic', 'wholesome', 'trending'] as const;
  
  const suggestions = lines.slice(0, 4).map((line, index) => ({
    text: line.replace(/^\d+\.?\s*/, '').trim(),
    confidence: Math.random() * 0.3 + 0.7, // 0.7-1.0
    category: categories[index % categories.length],
  }));

  return suggestions.filter(s => s.text.length > 0);
}

### Option 5: Completely Offline with Ollama (100% Free, No API Keys)

If you want to avoid all external APIs, you can run AI locally:

1. **Install Ollama** (https://ollama.ai/download):
```bash
# On macOS
brew install ollama

# On Linux
curl -fsSL https://ollama.ai/install.sh | sh

# On Windows - download from website