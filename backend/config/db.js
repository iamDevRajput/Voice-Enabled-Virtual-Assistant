import mongoose from "mongoose";

let listenersRegistered = false;

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const checkDbHealth = async () => {
    if (!isDbConnected() || !mongoose.connection.db) {
        return false;
    }
    try {
        await mongoose.connection.db.admin().ping();
        return true;
    } catch (error) {
        console.error("MongoDB health ping failed:", error.message);
        return false;
    }
};

const connectDb = async () => {
    const mongoUrl = process.env.MONGODB_URL?.trim();
    if (!mongoUrl) {
        throw new Error("MONGODB_URL is missing or empty in environment variables.");
    }

    if (!listenersRegistered) {
        listenersRegistered = true;
        mongoose.connection.on("disconnected", () => {
            console.error("MongoDB disconnected.");
        });
        mongoose.connection.on("error", (err) => {
            console.error("MongoDB connection error:", err.message);
        });
    }

    try {
        await mongoose.connect(mongoUrl, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

export default connectDb;