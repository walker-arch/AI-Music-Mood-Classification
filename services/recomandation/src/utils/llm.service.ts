import axios from 'axios';
import { GEMINI_API_KEY } from '../constant';

// 3. The asynchronous function to call the Gemini API
export async function llmClassify(time: string, weather: string): Promise<string> {
    const API_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    if (!GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY environment variable not set.");
    }

    // The prompt gives the model the data and the task
    const prompt = `Suggest me mood according to the following conditions.
    Time: "${time}"
    Weather: "${weather}"

    Return a string only from bellow [happy, sad, angry, relaxed, romantic, energetic, chill, focus], which is the mood suggestion.
  `;

    const requestBody = {
        // A system instruction to guide the model's behavior
        // systemInstruction: "You are an expert email classifier. Your response must be a single, valid JSON object.",
        contents: [{
            parts: [{
                text: prompt
            }]
        }],
    };

    try {
        const response = await axios.post(API_ENDPOINT, requestBody, {
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Assert the response data type to avoid 'unknown' errors
        const data = response.data as {
            candidates: Array<{
                content: {
                    parts: Array<{ text: string }>
                }
            }>
        };

        // The model's response text will be a JSON string.
        const mood = data.candidates[0].content.parts[0].text.trim();

        console.log("LLM classify res: ", mood);

        return mood;
    } catch (error: any) {
        if (error.isAxiosError && error.response) {
            console.error("API Error Status:", error.response?.status);
            console.error("API Error Data:", error.response?.data); // <-- **CRITICAL STEP**
        } else {
            console.error("Other Error:", error);
        }
        // Fallback/error-handling return
        return "chill";
    }
}

// Example usage (assuming you have an email object)

// llmClassify("2025-12-16T22:54:09.674Z", "sunny").then(result => console.log(result));
