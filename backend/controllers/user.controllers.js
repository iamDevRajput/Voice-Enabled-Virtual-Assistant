import uploadOnCloudinary from "../config/cloudinary.js";
import geminiResponse from "../gemini.js";
import User from "../models/user.model.js";
import moment from "moment";

export const getCurrentUser = async (req, res) => {
    
  try {

    const userId = req.userId;
    const user = await User.findById(userId).select("-password"); // isse user mil jayega aur usme se hum password hata ke return karayenge

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);

  } catch (error) {
    console.error("Failed to load current user:", { name: error?.name, code: error?.code });
    return res.status(500).json({ message: "Unable to load user profile" });
  }
};

// do cheeze update karna hai assistant name and assistant name

export const updateAssistant = async (req, res) => {
  try {
    const { 
      assistantName, 
      coreTheme, 
      personalityMode, 
      voiceId, 
      glowIntensity, 
      motionIntensity, 
      ambientPreset 
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        assistantName,
        coreTheme,
        personalityMode,
        voiceId,
        glowIntensity,
        motionIntensity,
        ambientPreset
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("Failed to update assistant:", { name: error?.name, code: error?.code });
    return res.status(400).json({ message: "Unable to update assistant settings" });
  }
};


// ab updateAssistant ke liye route bana lete hai goto : backend/routes/user.routes.js

export const askToAssistant = async (req, res) => {
  try {

    const command = typeof req.body?.command === "string" ? req.body.command.trim() : "";

    if (!command || command.length > 4000) {
      return res.status(400).json({ response: "Please provide a command under 4000 characters." });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ response: "User not found. Please sign in again." });
    }

    user.history.push(command);
    await user.save();

    const userName = user.name;
    const assistantName = user.assistantName;
    const result = await geminiResponse(command, assistantName, userName);

    if (!result) {
      return res.status(500).json({ response: "I'm sorry, I couldn't connect to my AI brain. Please check the API configuration." });
    }

    const jsonMatch = result.match(/{[\s\S]*}/);

    if (!jsonMatch) {
      return res.status(400).json({ response: "sorry, i can't understand" });
    }
    const gemResult = JSON.parse(jsonMatch[0]);
    const type = gemResult.type;

    switch (type) {

      case "get-date":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `current date is ${moment().format("YYYY-MM-DD")}`,
        });
      case "get-time":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `current time is ${moment().format("hh:mm A")}`,
        });
      case "get-day":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `today is ${moment().format("dddd")}`,
        });
      case "get-month":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: `today is ${moment().format("MMMM")}`,
        });

      case "google-search":
      case "youtube-search":
      case "youtube-play":
      case "general":
      case "calculator-open":
      case "instagram-open":
      case "facebook-open":
      case "whatsapp-open":
      case "chatgpt-open":
      case "weather-show":
      case "joke-tell":
      case "song-sing":
        return res.json({
          type,
          userInput: gemResult.userInput,
          response: gemResult.response,
        });

      default:
        return res
          .status(400)
          .json({ response: "I didn't understand that command." });
    }

  } catch (error) {
    console.error("Assistant request failed:", {
      name: error?.name,
      code: error?.code,
    });
    return res.status(500).json({
      success: false,
      error: "AssistantError",
      message: "Something went wrong while asking the assistant.",
    });
  }
};
