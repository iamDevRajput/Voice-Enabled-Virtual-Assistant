import jwt from "jsonwebtoken";

const isAuth = (req, res, next) => {
  try {
    const cookieToken = req.cookies?.token;
    const authorization = req.headers.authorization;
    const bearerMatch = typeof authorization === "string"
      ? authorization.match(/^Bearer\\s+(.+)$/i)
      : null;
    const token = cookieToken || bearerMatch?.[1];

    if (!token) {
      return res.status(401).json({ message: "Unauthorized: No token" });
    }

    const secret = process.env.JWT_SECRET?.trim();
    if (!secret) {
      console.error("Authentication unavailable: JWT_SECRET is not configured.");
      return res.status(503).json({ message: "Authentication is temporarily unavailable." });
    }

    const verified = jwt.verify(token, secret);
    if (!verified?.userId) {
      return res.status(401).json({ message: "Unauthorized: Invalid token" });
    }

    req.userId = verified.userId;
    return next();
  } catch {
    // Never log cookies, Authorization headers, or JWT values.
    return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
  }
};

export default isAuth;
