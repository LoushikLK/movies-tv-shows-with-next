import { connectMongo } from "middleware";
import type { NextApiRequest, NextApiResponse } from "next";
import { userModel } from "models/user";
import * as bcrypt from "bcrypt";
import * as jwt from "jsonwebtoken";
import { stringifySetCookie } from "cookie";

type Data = {
  message: string;
  data?: object;
};

const handler = async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ message: "Method not allowed" });
    }

    const name = String(req.body?.name ?? "").trim();
    const email = String(req.body?.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(req.body?.password ?? "");

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const newUser = new userModel({
      name,
      email,
      password: hashPassword,
      isEmailVerified: false,
      isPhoneVerified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    const saveUser = await newUser.save();
    if (!saveUser) {
      return res.status(400).json({ message: "User could not be saved" });
    }

    const token = jwt.sign(
      {
        _id: saveUser._id,
        email: saveUser.email,
      },
      String(process.env.JWT_SECRET_KEY),
      {
        expiresIn: 3600 * 24,
      }
    );

    res.setHeader(
      "Set-Cookie",
      stringifySetCookie({
        name: "authToken",
        value: token,
        path: "/",
      })
    );

    return res.status(200).json({
      message: "Account created successfully",
      data: {
        user: {
          _id: saveUser._id,
          name: saveUser.name,
          email: saveUser.email,
          created_at: saveUser.created_at,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export default connectMongo(handler);
