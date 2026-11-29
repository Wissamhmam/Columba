import jwt from "jsonwebtoken";

const adminAuth = (req, res, next) => {
  try {
    const token = req.headers.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please log in again.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Admin access required.",
      });
    }

    next();
  } catch (error) {
    console.error('Admin auth error:', error.message);
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please log in again.",
    });
  }
};

export default adminAuth;
