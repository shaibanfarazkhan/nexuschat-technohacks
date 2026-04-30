const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

/**
 * Generates a response from NexusBot using Google Gemini.
 * @param {string} userMessage - The message from the user.
 * @param {string} userName - The name of the user who sent the message.
 * @returns {Promise<string>} - The AI generated response.
 */
async function generateNexusResponse(userMessage, userName) {
    try {
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            return "Beep boop! 🤖 I'm NexusBot. I need an API key to think, but I'm here to say hello anyway!";
        }

        const prompt = `You are 'NexusBot', a friendly, helpful, and slightly funny AI chat bot in a real-time chat application. Keep your replies very short (1-2 sentences max). Respond naturally and conversationally to the users.\n\nUser ${userName} says: ${userMessage}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error('Gemini API Error:', error);
        return "I'm having a little trouble with my brain circuits right now, but I'm still listening! 🤖";
    }
}

module.exports = { generateNexusResponse };
