import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
  try {
    console.log(`[protectRoute] Incoming ${req.method} ${req.originalUrl}`);
    console.log("[protectRoute] Request origin:", req.headers.origin);
    console.log("[protectRoute] Cookie keys:", Object.keys(req.cookies || {}));

    let token = req.cookies?.jwt;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
      console.log("[protectRoute] Using token from Authorization header");
    }

    if (!token) {
      console.warn("[protectRoute] Missing jwt cookie. Headers:", {
        cookie: req.headers.cookie,
        authorization: req.headers.authorization,
      });
      return res.status(401).json({ message: "Unauthorized - No Token Provided" });
    }

    console.log("[protectRoute] JWT cookie present, length:", token.length);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded) {
      return res.status(401).json({ message: "Unauthorized - Invalid Token" });
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("[protectRoute] Error:", error.message, error.stack);
    res.status(500).json({ message: "Internal server error" });
  }
};
