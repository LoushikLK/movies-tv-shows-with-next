import mongoose, { Document, Model, Schema } from "mongoose";

export type CacheResourceType =
  | "details"
  | "list"
  | "trending"
  | "genre"
  | "search"
  | "youtube";

export interface ITmdbCache extends Document {
  cacheKey: string;
  resourceType: CacheResourceType;
  payload: unknown;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const tmdbCacheSchema = new Schema<ITmdbCache>(
  {
    cacheKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    resourceType: {
      type: String,
      required: true,
      enum: ["details", "list", "trending", "genre", "search", "youtube"],
      index: true,
    },
    payload: {
      type: Schema.Types.Mixed,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "tmdb_caches",
  }
);

// MongoDB TTL index: automatically deletes documents once expiresAt is reached
tmdbCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const TmdbCacheModel: Model<ITmdbCache> =
  mongoose.models.TmdbCache ||
  mongoose.model<ITmdbCache>("TmdbCache", tmdbCacheSchema);
