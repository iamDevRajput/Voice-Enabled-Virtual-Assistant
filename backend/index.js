import express from "express"
import dotenv from "dotenv"
import connectDb, { checkDbHealth, isDbConnected } from "./config/db.js"
import authRouter from "./routes/auth.routes.js"
import userRouter from "./routes/user.routes.js"
import cookieParser from "cookie-parser"
import cors from "cors"
import geminiResponse from "./gemini.js"

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

const REQUIRED_ENV_VARS = [
    { name: "MONGODB_URL", hint: "MongoDB Atlas connection string" },
    { name: "JWT_SECRET", hint: "Secret key for signing JWT auth tokens" },
    { name: "GEMINI_API_URL", hint: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_API_KEY" },
];

const missingEnvVars = REQUIRED_ENV_VARS.filter(
    ({ name }) => !process.env[name] || process.env[name].trim() === ""
);

if (missingEnvVars.length > 0) {
    console.error("\n❌ CRITICAL STARTUP ERROR ❌");
    for (const { name, hint } of missingEnvVars) {
        console.error(`Missing or empty environment variable: ${name} (${hint})`);
    }
    console.error("Please configure all required environment variables before starting the server.\n");
    process.exit(1);
}

const app = express()
app.set("trust proxy", 1)

// cors is use to connect frontend and backend
app.use(cors({
    origin: function (origin, callback) {
        const allowedOrigins = [
            process.env.FRONTEND_URL,
            "https://virtualassistant-03vg.onrender.com",
            "https://voice-enabled-virtual-assistant-tlmt.onrender.com",
            "https://voice-enabled-virtual-assistant.vercel.app",
            "https://voice-enabled-virtual-assistant-production.up.railway.app"
        ];
        // Allow any localhost port, vercel apps, railway apps, render apps, or specific allowed origins
        if (!origin || /^http:\/\/localhost:\d+$/.test(origin) || /^https:\/\/.*\.vercel\.app$/.test(origin) || /^https:\/\/.*\.onrender\.com$/.test(origin) || /^https:\/\/.*\.up\.railway\.app$/.test(origin) || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}))

const PORT = process.env.PORT || 5000

// akar koi data aayega to usko json format me bhejna hoga
app.use(express.json()) 

app.use(cookieParser()) 

/* app.use() -> middleware
   Ye middleware function /signup, /signin(login), /logout use karne se pehle uske aage /api/auth laga dega
   URL : URL/api/auth/signup -> example
*/ 
app.use("/api/auth", authRouter)  // whenever a request starts with this path( /api/auth ), send it to this router (authRouter)
app.use("/api/user", userRouter) // whenever a request starts with this path( /api/user ), send it to this router (userRouter)

// ✅ Test route to check if backend is running
app.get("/api/test", (req, res) => {
  const dbConnected = isDbConnected();
  res.status(dbConnected ? 200 : 503).json({
    message: "Backend is working 🚀",
    database: dbConnected ? "connected" : "disconnected",
  });
});

app.get("/api/health", async (req, res) => {
  const healthy = await checkDbHealth();
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "error",
    database: healthy ? "connected" : "disconnected",
  });
});



app.get("/", async (req, res) => {
    try {
        const { prompt, assistantName, userName } = req.query;

        let result = await geminiResponse(prompt, assistantName, userName);

        // If Gemini wrapped JSON in ```json ... ```
        if (typeof result === "string") {
            result = result.replace(/```json|```/g, "").trim();
        }

        // Parse safely
        let parsed;
        try {
            parsed = JSON.parse(result);
        } catch {
            return res.status(400).json({ error: "Invalid JSON from Gemini", raw: result });
        }

        res.json(parsed);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Something went wrong" });
    }
});



const startServer = async () => {
    try {
        await connectDb();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server due to database connection error:", error.message);
        process.exit(1);
    }
};

startServer();

