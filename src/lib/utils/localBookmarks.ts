import type { MediaType } from "types/tmdb";

export interface LocalBookmarkItem {
  showType: "MOVIE" | "TV";
  showId: string;
  savedAt: number;
}

const STORAGE_KEY = "moviehub_bookmarks_v1";
export const BOOKMARKS_UPDATED_EVENT = "moviehub:bookmarks-updated";

function normalizeType(mediaType: MediaType | string): "MOVIE" | "TV" {
  return String(mediaType).toLowerCase() === "tv" ? "TV" : "MOVIE";
}

function normalizeId(showId: string | number): string {
  return String(showId ?? "").trim();
}

export function getLocalBookmarks(): LocalBookmarkItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalBookmarkItem =>
        Boolean(item) &&
        (item.showType === "MOVIE" || item.showType === "TV") &&
        typeof item.showId === "string" &&
        item.showId.length > 0
    );
  } catch {
    return [];
  }
}

function saveLocalBookmarks(items: LocalBookmarkItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(BOOKMARKS_UPDATED_EVENT));
  } catch {
    // Ignore quota or private-browsing storage errors
  }
}

export function isLocallyBookmarked(
  mediaType: MediaType | string,
  showId: string | number
): boolean {
  const showType = normalizeType(mediaType);
  const id = normalizeId(showId);
  if (!id) return false;

  return getLocalBookmarks().some(
    (item) => item.showType === showType && item.showId === id
  );
}

export function setLocalBookmark(
  mediaType: MediaType | string,
  showId: string | number,
  bookmarked: boolean
): void {
  const showType = normalizeType(mediaType);
  const id = normalizeId(showId);
  if (!id) return;

  const current = getLocalBookmarks();
  const exists = current.some(
    (item) => item.showType === showType && item.showId === id
  );

  if (bookmarked && !exists) {
    saveLocalBookmarks([{ showType, showId: id, savedAt: Date.now() }, ...current]);
  } else if (!bookmarked && exists) {
    saveLocalBookmarks(
      current.filter((item) => !(item.showType === showType && item.showId === id))
    );
  }
}

export function toggleLocalBookmark(
  mediaType: MediaType | string,
  showId: string | number
): boolean {
  const nextState = !isLocallyBookmarked(mediaType, showId);
  setLocalBookmark(mediaType, showId, nextState);
  return nextState;
}
