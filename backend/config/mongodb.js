import mongoose from "mongoose";

export function buildMongoUri(rawUri, dbName = "e-commerce") {
  if (!rawUri) return "";
  const trimmed = rawUri.trim();
  const qIndex = trimmed.indexOf("?");
  const base = (qIndex >= 0 ? trimmed.slice(0, qIndex) : trimmed).replace(/\/+$/, "");
  const query = qIndex >= 0 ? trimmed.slice(qIndex) : "";
  return `${base}/${dbName}${query}`;
}

const connectDB = async () => {
  mongoose.connection.on('connected', () => {
    console.log("DB Connected");
  });
  mongoose.connection.on('error', (err) => {
    console.error("MongoDB connection error:", err);
  });
  try {
    const uri = buildMongoUri(process.env.MONGODB_URI);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  }
};

export default connectDB;
