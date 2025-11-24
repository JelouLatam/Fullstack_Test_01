import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      throw new Error("MONGO_URI está indefinida");
    }

    await mongoose
      .connect(uri)
      .then(() => console.log("MongoDB conectado"))
      .catch((err) => console.error("Error de conexión:", err));
    console.log("MongoDB Connected");
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};
