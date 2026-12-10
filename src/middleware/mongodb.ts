import { NextApiHandler, NextApiRequest, NextApiResponse } from "next";
import { connectToDatabase } from "lib/db/connect";

const dbConnect =
  (handler: NextApiHandler) =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      await connectToDatabase();
      return handler(req, res);
    } catch (error) {
      console.error("MongoDB connection error:", error);
      return res.status(500).json({ message: "Database connection failed" });
    }
  };

export default dbConnect;
