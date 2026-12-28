import Link from "next/link";
import React from "react";

const Footer = () => {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="my-container py-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]"
            >
              Movie<span className="text-[var(--accent-primary)]">Hub</span>
            </Link>
            <span className="text-xs text-[var(--text-muted)]">
              &copy; {new Date().getFullYear()} MovieHub. Powered by TMDB.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dmca"
              className="inline-flex h-9 items-center rounded-full liquid-glass-control px-3.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)] transition-all"
            >
              DMCA &amp; Disclaimer
            </Link>
          </div>
        </div>

        <p className="border-t border-[var(--border-subtle)] pt-4 text-center sm:text-left text-xs leading-relaxed text-[var(--text-muted)]">
          <strong className="font-semibold text-[var(--text-secondary)]">
            Disclaimer &amp; DMCA:
          </strong>{" "}
          MovieHub does not host, upload, store, or distribute any video, media,
          or copyrighted files on its servers. This site only indexes metadata
          from TMDB and displays embedded players or redirects to content that
          is already publicly available on independent third-party websites.{" "}
          <Link
            href="/dmca"
            className="font-medium text-[var(--accent-primary)] hover:underline"
          >
            Read full DMCA notice
          </Link>
          .
        </p>
      </div>
    </footer>
  );
};

export default Footer;
