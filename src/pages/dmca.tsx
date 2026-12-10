import Link from "next/link";
import Layouts from "layouts";

const DmcaPage = () => {
  return (
    <Layouts title="DMCA & Disclaimer | MovieHub">
      <section className="my-container pt-24 pb-12 sm:pt-28 sm:pb-16">
        <div className="mx-auto max-w-3xl rounded-3xl liquid-glass p-6 sm:p-10 flex flex-col gap-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-[var(--accent-primary-soft)] border border-teal-500/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              Legal &amp; Notice
            </span>
            <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Disclaimer &amp; DMCA Notice
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Information regarding content indexing, external redirects, and
              copyright compliance.
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                No Hosting or Distribution
              </h2>
              <p className="mt-1.5">
                MovieHub does not host, upload, store, stream, or distribute any
                movies, TV shows, video files, or other copyrighted media on its
                own servers. All movie and series metadata, posters, ratings,
                and descriptions are retrieved from The Movie Database (TMDB)
                API, and trailers are embedded via YouTube.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                External Links &amp; Redirects Only
              </h2>
              <p className="mt-1.5">
                Any external download or watch links provided on this site
                merely redirect users to content that is already publicly
                available on independent third-party websites. MovieHub has no
                control over, and assumes no responsibility for, the content,
                availability, or practices of any external third-party site.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                DMCA Compliance
              </h2>
              <p className="mt-1.5">
                Because MovieHub does not host or store any media files,
                copyright removal requests for hosted files should be directed
                to the respective third-party hosting provider where the
                content resides. If you believe an external link or metadata
                reference on MovieHub should be reviewed or removed, please
                reach out with the specific page URL and details.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-full bg-[var(--accent-primary)]/90 border border-white/25 px-6 text-sm font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_8px_20px_-4px_rgba(20,184,166,0.45)] hover:bg-[var(--accent-primary-hover)] transition-all"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </Layouts>
  );
};

export default DmcaPage;
