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
              Information regarding content indexing, third-party embedded
              players, external links, and copyright compliance.
            </p>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                No Hosting or Distribution
              </h2>
              <p className="mt-1.5">
                MovieHub does not host, upload, store, transcode, or distribute
                any movies, TV shows, video files, or other copyrighted media on
                its own servers. All metadata, posters, backdrops, ratings, and
                descriptions are retrieved from The Movie Database (TMDB) API,
                and trailers are embedded via YouTube.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Third-Party Embedded Players
              </h2>
              <p className="mt-1.5">
                When you choose to watch a title, MovieHub loads an embedded
                video player directly from independent third-party providers
                (such as VidRift, VidLink, VidFast, VidSrc, AutoEmbed,
                SuperEmbed, and 2Embed) using standard HTML{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">
                  &lt;iframe&gt;
                </code>{" "}
                elements. MovieHub does not own, operate, moderate, or store any
                streams served by these third-party embeds, and assumes no
                responsibility for their availability, ads, or content.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                External Links &amp; Redirects Only
              </h2>
              <p className="mt-1.5">
                Any external download or watch links provided on details pages
                merely redirect users to content that is already publicly
                available on independent third-party websites. MovieHub has no
                control over the content, legality, or practices of any external
                site.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white/5 p-4 sm:p-5">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                DMCA Compliance
              </h2>
              <p className="mt-1.5">
                Because MovieHub does not host or store any media files, all
                copyright takedown or DMCA removal requests for hosted videos
                should be submitted directly to the respective third-party
                streaming or hosting provider serving the file. MovieHub
                respects intellectual property rights and does not claim
                ownership of any third-party trademarks, logos, or artwork.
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
