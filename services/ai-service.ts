/**
 * AI Service - OpenAI and LangChain Integration
 * 
 * Handles all AI-related operations including:
 * - Response generation
 * - Embedding creation for RAG
 * - Sentiment analysis
 * - Future: Multi-agent workflows
 */

import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export interface AIResponse {
  content: string;
  model: string;
  tokensUsed: number;
}

/**
 * Generates an AI response for a support ticket
 * 
 * @param prompt - The user's question or ticket content
 * @param context - Optional context from knowledge base (RAG)
 * @returns Generated response
 */
export async function generateResponse(
  prompt: string,
  context?: string
): Promise<AIResponse> {
  try {
    const systemPrompt = `You are a helpful customer support AI assistant. 
Your goal is to provide accurate, empathetic, and concise responses to customer inquiries.
${context ? `\n\nRelevant context from knowledge base:\n${context}` : ''}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return {
      content: completion.choices[0].message.content || '',
      model: completion.model,
      tokensUsed: completion.usage?.total_tokens || 0,
    };
  } catch (error) {
    console.error('Error generating AI response:', error);
    throw new Error('Failed to generate AI response');
  }
}

/**
 * Analyzes sentiment of text using OpenAI
 * 
 * @param text - Text to analyze
 * @returns Sentiment score from -1 (negative) to 1 (positive)
 */
export async function analyzeSentiment(text: string): Promise<number> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Analyze the sentiment of the following text and return ONLY a number between -1 and 1:
-1 = very negative
0 = neutral
1 = very positive

Return only the number, no explanation.`,
        },
        { role: 'user', content: text },
      ],
      temperature: 0.3,
      max_tokens: 10,
    });

    const score = parseFloat(completion.choices[0].message.content || '0');
    return Math.max(-1, Math.min(1, score)); // Clamp between -1 and 1
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return 0; // Return neutral on error
  }
}

/**
 * Creates embeddings for text (for RAG/vector search)
 * 
 * @param text - Text to embed
 * @returns Vector embedding (1536 dimensions for text-embedding-3-small)
 */
export async function createEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error('Error creating embedding:', error);
    throw new Error('Failed to create embedding');
  }
}

/**
 * Batch create embeddings for multiple texts
 * 
 * @param texts - Array of texts to embed
 * @returns Array of embeddings
 */
export async function batchCreateEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts,
    });

    return response.data.map(item => item.embedding);
  } catch (error) {
    console.error('Error creating batch embeddings:', error);
    throw new Error('Failed to create batch embeddings');
  }
}

/**
 * Calculates cosine similarity between two vectors
 * Used for finding similar knowledge base articles
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Summarizes a long conversation thread
 * Useful for ticket history and context compression
 */
export async function summarizeConversation(messages: string[]): Promise<string> {
  try {
    const conversationText = messages.join('\n\n');

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Summarize the following customer support conversation concisely, highlighting key issues and resolutions.',
        },
        { role: 'user', content: conversationText },
      ],
      temperature: 0.5,
      max_tokens: 200,
    });

    return completion.choices[0].message.content || '';
  } catch (error) {
    console.error('Error summarizing conversation:', error);
    throw new Error('Failed to summarize conversation');
  }
}
