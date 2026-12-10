import { useEffect, useState } from "react";
import Link from "next/link";
import Layouts from "layouts";
import Private from "layouts/Private";
import { useApiData } from "hooks";
import { useAppContext } from "context";
import { FavoriteCard } from "components/common";
import { Badge, Skeleton } from "components/ui";
import {
  BOOKMARKS_UPDATED_EVENT,
  getLocalBookmarks,
  type LocalBookmarkItem,
} from "lib/utils/localBookmarks";

const Profile = () => {
  const { user } = useAppContext();
  const [localItems, setLocalItems] = useState<LocalBookmarkItem[]>([]);

  useEffect(() => {
    const sync = () => setLocalItems(getLocalBookmarks());
    const timer = window.setTimeout(sync, 0);
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, sync);
    };
  }, []);

  const userUrl = user?._id ? `/api/user/${user._id}` : null;
  const favUrl = user?._id ? `/api/user/${user._id}/favorites` : null;

  const { data, loading } = useApiData(userUrl);
  const favorites = useApiData(favUrl);

  const profileData = data?.data || user;
  const remoteFavItems: Array<{ showType: string; showId: string }> =
    favorites?.data?.data?.favorites ?? [];

  const mergedMap = new Map<string, { showType: string; showId: string }>();
  for (const item of remoteFavItems) {
    const key = `${String(item.showType).toUpperCase()}-${String(item.showId)}`;
    mergedMap.set(key, {
      showType: String(item.showType).toUpperCase(),
      showId: String(item.showId),
    });
  }
  for (const item of localItems) {
    const key = `${item.showType}-${item.showId}`;
    if (!mergedMap.has(key)) {
      mergedMap.set(key, { showType: item.showType, showId: item.showId });
    }
  }
  const favItems = Array.from(mergedMap.values());

  const initial = (
    profileData?.userName?.[0] ||
    profileData?.name?.[0] ||
    "U"
  ).toUpperCase();

  return (
    <Private>
      <Layouts title="Profile | MovieHub">
        <section className="my-container overflow-x-hidden pt-24 pb-8 sm:pt-28 sm:pb-12 flex flex-col gap-8 sm:gap-10">
          {/* Profile Card */}
          <div className="liquid-glass rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 border-b border-[var(--border-subtle)] pb-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-3xl font-extrabold text-white shadow-lg shadow-teal-500/25">
                {initial}
              </div>
              <div className="flex-1">
                {loading ? (
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                        {profileData?.name || "MovieHub Member"}
                      </h1>
                      {profileData?.userName && (
                        <Badge variant="accent">@{profileData.userName}</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                      {profileData?.email}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Email
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text-primary)] break-all">
                  {profileData?.email || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Phone
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  {profileData?.phone
                    ? `${profileData.country ? `+${profileData.country} ` : ""}${profileData.phone}`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Member Since
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  {profileData?.created_at
                    ? new Date(profileData.created_at).toDateString()
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Favorites Grid */}
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Your Favorites
              </h2>
              <Badge variant="default">{favItems.length} saved</Badge>
            </div>

            {favorites.loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-video w-full" rounded="xl" />
                ))}
              </div>
            ) : favItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {favItems.map((item) => (
                  <FavoriteCard
                    key={`${item.showType}-${item.showId}`}
                    type={item.showType}
                    id={item.showId}
                  />
                ))}
              </div>
            ) : (
              <div className="liquid-glass rounded-3xl p-10 text-center">
                <p className="text-base font-semibold text-[var(--text-primary)]">
                  No favorites yet
                </p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Explore movies and TV shows and bookmark your favorites to see
                  them here.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-[var(--accent-primary)]/90 border border-white/25 px-5 text-sm font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_8px_20px_-4px_rgba(20,184,166,0.45)] hover:bg-[var(--accent-primary-hover)] transition-all"
                >
                  Browse Titles
                </Link>
              </div>
            )}
          </div>
        </section>
      </Layouts>
    </Private>
  );
};

export default Profile;
