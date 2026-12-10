import { auth, connectMongo } from "middleware";
import { favoritesModel } from "models/favorites";
import type { NextApiRequest, NextApiResponse } from "next";

type Data = {
  message?: string;
  data?: {
    added?: boolean;
    favorites?: unknown;
  };
};

const handler = async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ message: "Method not supported" });
    }

    const userId = String(req.query.id ?? req.body?.user ?? "");
    const normalizedType = String(req.body?.type ?? "").toUpperCase();
    const normalizedShowId = String(req.body?.showId ?? "").trim();

    if (
      !userId ||
      !normalizedShowId ||
      (normalizedType !== "MOVIE" && normalizedType !== "TV")
    ) {
      return res.status(400).json({ message: "Invalid bookmark parameters" });
    }

    const existingDoc = await favoritesModel.findOne({ user: userId });

    if (!existingDoc) {
      const created = await favoritesModel.create({
        user: userId,
        favorites: [{ showId: normalizedShowId, showType: normalizedType }],
      });

      return res.status(200).json({
        message: "Added to favorites",
        data: { added: true, favorites: created.favorites },
      });
    }

    const alreadyBookmarked = existingDoc.favorites.some(
      (item: { showId: string; showType: string }) =>
        item.showId === normalizedShowId &&
        String(item.showType).toUpperCase() === normalizedType
    );

    if (alreadyBookmarked) {
      const updated = await favoritesModel.findOneAndUpdate(
        { user: userId },
        {
          $pull: {
            favorites: {
              showId: normalizedShowId,
              showType: normalizedType,
            },
          },
        },
        { new: true }
      );

      return res.status(200).json({
        message: "Removed from favorites",
        data: { added: false, favorites: updated?.favorites ?? [] },
      });
    }

    const updated = await favoritesModel.findOneAndUpdate(
      { user: userId },
      {
        $push: {
          favorites: {
            showId: normalizedShowId,
            showType: normalizedType,
          },
        },
      },
      { new: true }
    );

    return res.status(200).json({
      message: "Added to favorites",
      data: { added: true, favorites: updated?.favorites ?? [] },
    });
  } catch (error) {
    console.error("Favorites toggle error:", error);
    return res.status(500).json({
      message: "Failed to update favorites",
    });
  }
};

export default connectMongo(auth(handler));
