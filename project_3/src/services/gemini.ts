import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Google Generative AI client with an API key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'default_key');

// Get the specific model
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Function to query the Gemini AI about election processes.
 * @param query The user's question.
 * @returns The AI's response as a string.
 */
export async function getElectionInfo(query: string): Promise<string> {
  const prompt = `You are an expert assistant on the election process, timelines, and voting steps.
Your goal is to help users understand how elections work in an interactive, easy-to-follow, and accessible way.
Please answer the following user question accurately and concisely, focusing on educational information about elections.

User Question: ${query}`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating content from Gemini:", error);
    throw new Error("Failed to fetch information from the election assistant.");
  }
}
