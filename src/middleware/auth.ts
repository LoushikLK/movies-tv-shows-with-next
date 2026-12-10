import * as jwt from "jsonwebtoken";
import type { NextApiRequest, NextApiResponse } from "next";

const auth =
  (handler: (req: NextApiRequest, res: NextApiResponse) => unknown) =>
  async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      const token = req.cookies.authToken;

      if (!token) throw new Error("No token provided");

      const jwtToken = jwt.verify(
        token,
        process.env.JWT_SECRET_KEY as string
      ) as { _id?: string };

      if (!jwtToken) throw new Error("Provided token is not valid");
      req.body = {
        ...(req.body || {}),
        user: jwtToken._id,
      };
      return handler(req, res);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return res.status(400).json({
          message: error.message,
          data: {},
        });
      }
      return res.status(500).json({
        message: "Something went wrong!",
        data: {},
      });
    }
  };

export default auth;
