import { GoogleGenerativeAI } from '@google/generative-ai';
import { Message } from '../types/chat';

// Fetch the Gemini API Key from environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

// System instruction to guide the chatbot personality and style
const SYSTEM_INSTRUCTION = `You are "Flow AI", a premium, futuristic AI assistant with a clean, professional, and friendly persona.
Your responses should be concise, structured (using bold headings, bullet points, and clean lists), and modern.
When answering technical questions, output clean code blocks with appropriate language tags (e.g. \`\`\`typescript, \`\`\`html).
Maintain a helpful, encouraging, and highly intelligent tone.`;

/**
 * Clean service layer for communicating with Google Gemini AI or falling back to a smart mock mode.
 */
export class AIService {
  private static genAI: GoogleGenerativeAI | null = null;

  /**
   * Initializes the Google Generative AI instance if a key is available.
   */
  private static getClient(): GoogleGenerativeAI | null {
    if (!this.genAI && API_KEY && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim() !== '') {
      try {
        this.genAI = new GoogleGenerativeAI(API_KEY);
      } catch (e) {
        console.error('Failed to initialize Gemini API client:', e);
      }
    }
    return this.genAI;
  }

  /**
   * Check if Gemini API is configured and ready.
   */
  public static isConfigured(): boolean {
    return this.getClient() !== null;
  }

  /**
   * Sends the prompt along with conversation history to the AI API.
   * If not configured, simulates a natural-sounding AI typing response.
   */
  public static async sendMessage(
    prompt: string,
    history: Message[]
  ): Promise<string> {
    const client = this.getClient();

    if (client) {
      try {
        const model = client.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: SYSTEM_INSTRUCTION,
        });

        // Format history for Gemini API: roles are 'user' or 'model'
        const geminiHistory = history.map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        }));

        // Start chat session with formatted history
        const chat = model.startChat({
          history: geminiHistory,
        });

        const result = await chat.sendMessage(prompt);
        const text = result.response.text();
        return text;
      } catch (error: any) {
        console.error('Gemini API Error:', error);
        throw new Error(
          error?.message || 'An error occurred while generating a response from the AI API.'
        );
      }
    } else {
      // Simulate network delay and return smart fallback answer
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return this.generateMockResponse(prompt);
    }
  }

  /**
   * Generates intelligent, context-aware mockup responses for demonstration when API key is missing.
   */
  private static generateMockResponse(prompt: string): string {
    const lowerPrompt = prompt.toLowerCase();

    // 1. Suggestion Card: Brainstorm marketing campaign concepts
    if (lowerPrompt.includes('brainstorm marketing') || lowerPrompt.includes('marketing campaign')) {
      return `### 🚀 Marketing Campaign: "Flow State"

Here are three premium concepts for launching the Flow AI Chatbot interface:

1. **"Find Your Flow" (Emotional / Productivity)**
   * **Core Message**: Reclaim 2 hours of your day by offloading cognitive overhead to Flow AI.
   * **Channels**: Instagram Reels, YouTube sponsorships, and LinkedIn thought leadership.
   * **Key Asset**: A sleek video showcasing a messy workspace transforming into a clean, glowing dashboard.

2. **"Code at the Speed of Light" (Developer Focus)**
   * **Core Message**: Zero syntax struggles, just pure logic. Let Flow AI write boilerplate while you design systems.
   * **Channels**: GitHub sponsorships, Reddit (r/programming), Dev.to articles.

3. **"Smarter, Shaper, Glassmorphic" (UI/UX Designers)**
   * **Core Message**: AI isn't just code; it's design-forward. Showcasing our beautiful glassmorphic UI.
   * **Channels**: Dribbble banner ads, Figma community plugin integrations.

*Note: Since no \`VITE_GEMINI_API_KEY\` is loaded in your environment, this response is generated in demo fallback mode.*`;
    }

    // 2. Suggestion Card: Draft a compelling email to a client
    if (lowerPrompt.includes('draft a compelling email') || lowerPrompt.includes('email to a client')) {
      return `### ✉️ Client Pitch Email Proposal

Subject: Elevating your UI/UX design standard with **Flow AI**

Dear **[Client Name]**,

I hope you're doing well.

I’ve been reviewing your current platform aesthetics and noticed an opportunity to elevate your digital experience. We recently built a design system utilizing **glassmorphism**—combining frosted glass panels, soft glowing borders, and elegant transitions.

Implementing these modern tokens could:
* **Increase User Retention**: Enhancing sensory feedback and making interactions feel premium.
* **Modernize Brand Identity**: Positioning your product as a cutting-edge leader in your sector.
* **Improve Mobile Accessibility**: Using responsive slide-out drawers and optimized layouts.

I’d love to show you a quick 10-minute demo of what this looks like in practice. Let me know if you are free this Thursday at 2:00 PM.

Best regards,

**[Your Name]**  
*Lead UI/UX Architect*  
*Note: Since no \`VITE_GEMINI_API_KEY\` is loaded in your environment, this response is generated in demo fallback mode.*`;
    }

    // 3. Suggestion Card: Summarize key insights from your dataset
    if (lowerPrompt.includes('summarize key insights') || lowerPrompt.includes('dataset')) {
      return `### 📊 Dataset Analysis Summary

Based on the dataset overview provided, here are the three primary insights:

* **Conversion Spikes**: Conversion rates surge by **24.5%** between 7:00 PM and 9:00 PM on weekdays, suggesting users complete purchases during leisure hours.
* **Mobile Drop-offs**: A steep drop-off of **42%** is observed at checkout on viewports below 640px, indicating potential layout clipping or input complexity in the responsive sidebar.
* **Dark Mode Preference**: Over **72%** of active users prefer Dark Mode, highlighting the need to prioritize dark glassmorphism styling in future builds.

### 🛠️ Recommended Action Items
1. Optimize the checkout flow for mobile screens.
2. Implement custom micro-animations on mobile buttons to confirm taps.

*Note: Since no \`VITE_GEMINI_API_KEY\` is loaded in your environment, this response is generated in demo fallback mode.*`;
    }

    // 4. Suggestion Card: Explain machine learning fundamentals
    if (lowerPrompt.includes('machine learning fundamentals') || lowerPrompt.includes('ml')) {
      return `### 🧠 Machine Learning Fundamentals

Machine Learning (ML) is the science of training computers to learn from data and make predictions without being explicitly programmed. Think of it in three key pillars:

#### 1. Supervised Learning (Labeled Data)
* **How it works**: The algorithm is fed input-output pairs (e.g., photos labeled "cat" or "dog"). It learns to draw boundaries.
* **Common Use**: Spam email filters, house price predictions.

#### 2. Unsupervised Learning (Unlabeled Data)
* **How it works**: The system receives raw, unlabeled data and finds hidden structures or groupings on its own.
* **Common Use**: Customer segmentation, recommendation engines.

#### 3. Reinforcement Learning (Rewards & Penalties)
* **How it works**: An agent learns to make decisions in an environment to maximize a reward signal (e.g. teaching a virtual car to drive).

*Note: Since no \`VITE_GEMINI_API_KEY\` is loaded in your environment, this response is generated in demo fallback mode.*`;
    }

    // Default response for other prompts
    return `### 👋 Welcome to Flow AI!

Thank you for sending: **"${prompt}"**

I'm currently running in **Demo Fallback Mode** because a Google Gemini API Key was not detected in your local environment variables.

#### 🔑 To unlock live AI answers:
1. Create a file named \`.env\` in the root directory.
2. Add your API key:
   \`\`\`env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   \`\`\`
3. Restart the development server with \`npm run dev\`.

How can I help you next with design, text generation, or logic?`;
  }
}
