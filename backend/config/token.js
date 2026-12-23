import jwt from "jsonwebtoken";

const genToken = async (userId) => {
    const secret = process.env.JWT_SECRET?.trim();
    if (!secret) {
        throw new Error("JWT_SECRET is missing or empty.");
    }

    try {
        // we will generate token by using json web token (jwt)
        const token = jwt.sign({ userId }, secret, { expiresIn: "10d" }); // expires in 10 days (after 10 days user have to login again)
        return token;
    } catch (error) {
        console.error("Error generating token:", error.message);
        throw new Error("Token generation failed");
    }
};

export default genToken;
