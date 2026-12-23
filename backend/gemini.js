import axios from "axios";

const geminiResponse = async (command, assistantName, userName) => {

  try {

    const configuredApiUrl = process.env.GEMINI_API_URL;
    if (!configuredApiUrl) {
      throw new Error("GEMINI_API_URL is not configured");
    }

    // Prefer the dedicated secret. The URL query fallback keeps older deployments
    // working until GEMINI_API_KEY is configured in the hosting environment.
    const apiUrl = new URL(configuredApiUrl);
    const apiKey = process.env.GEMINI_API_KEY?.trim() || apiUrl.searchParams.get("key");
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    // Send the key in a header instead of the URL to reduce accidental log exposure.
    apiUrl.searchParams.delete("key");

    const prompt = `You are a virtual assistant named ${assistantName} created by ${userName}. 
    You are not Google. You will now behave like a voice-enabled assistant.

    Your task is to understand the user's natural language input and respond with a JSON object like this:

    {
    "type": "general" | "google-search" | "youtube-search" | "youtube-play" | "get-time" | "get-date" | "get-day" | "get-month"|"calculator-open" | "instagram-open" |"facebook-open" | "whatsapp-open" |"weather-show"
    ,
    "userInput": "<original user input>" {only remove your name from userinput if exists} and agar kisi ne google ya youtube pe kuch search karne ko bola hai to userInput me only bo search baala text jaye,

    "response": "<a short spoken response to read out loud to the user>"
    }

    Instructions:
    - "type": determine the intent of the user.
    - "userinput": original sentence the user spoke.
    - "response": A short voice-friendly reply, e.g., "Sure, playing it now", "Here's what I found", "Today is Tuesday", etc.

    Type meanings:
    - "general": if it's a factual or informational question. aur agar koi aisa question puchta hai jiska answer tume pata hai usko bhi general ki category me rakho and give answer in short
        Examples: 
          • "Where is Manali?" → reply with its location. 
          • "Who is SRK / Narendra Modi?" → reply with a short description. 
          • "What is happening in India/America right now?" → give a brief update. 
          • "Explain Harry Potter in detail" → give a concise explanation of the story. 
          • "Any general question."
        In all such cases, answer directly in "response" with a short but clear explanation.
    - "google-search": if user wants to search something on Google .
    - "youtube-search": if user wants to search something on YouTube.
    - "youtube-play": if user wants to directly play a video or song.
    - "calculator-open": if user wants to  open a calculator .
    - "instagram-open": if user wants to  open instagram .
    - "facebook-open": if user wants to open facebook.
    - "whatsapp-open": if user wants to open whatsapp.
    - "chatgpt-open": if user wants to open whatsapp.
    - "weather-show": if user wants to know weather
    - "get-time": if user asks for current time.
    - "get-date": if user asks for today's date.
    - "get-day": if user asks what day it is.
    - "get-month": if user asks for the current month.
    - "joke-tell": if user asks for a joke → return a short funny joke.
    - "song-sing": if user asks you to sing a song → generate a few lines of a song (approx. 10 seconds).


    Important:
    - Use ${userName} agar koi puche tume kisne banaya 
    - Only respond with the JSON object, nothing else.


    now your userInput- ${command}
    `;

    const result = await axios.post(apiUrl.toString(), {
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }, {
      headers: {
        "x-goog-api-key": apiKey,
      },
    });

    return result.data.candidates[0].content.parts[0].text;

  } catch (error) {
    // Never log the full Axios error: its config can contain the Gemini API key in the request URL.
    console.error("Gemini API request failed:", {
      status: error?.response?.status ?? null,
      code: error?.code ?? "UNKNOWN",
    });
    return null;
  }
};

export default geminiResponse;


// now we make a controller : backend/controllers/user.controllers.js