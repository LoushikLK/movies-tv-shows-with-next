import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: {
    type: String,
    required: true,
    index: true,
  },
  favorites: [
    {
      showId: {
        type: String,
        required: true,
      },
      showType: {
        type: String,
        required: true,
        enum: ["MOVIE", "TV"],
      },
    },
  ],
});

if (process.env.NODE_ENV !== "production" && mongoose.models.favorite) {
  delete mongoose.models.favorite;
}

const favoritesModel =
  mongoose.models.favorite || mongoose.model("favorite", schema);

export { favoritesModel };
