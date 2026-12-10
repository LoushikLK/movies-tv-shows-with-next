import "../styles/globals.css";
import { useEffect } from "react";
import Head from "next/head";
import NextTopLoader from "nextjs-toploader";

import type { AppProps } from "next/app";
import { AppContextProvider } from "context/useAppContext";
import { ToastProvider } from "components/ui";

function MyApp({ Component, pageProps }: AppProps) {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          // Ignore service worker registration errors
        });
    }
  }, []);

  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
      </Head>
      <AppContextProvider>
        <ToastProvider>
          <NextTopLoader color="#14b8a6" height={2} showSpinner={false} />
          <Component {...pageProps} />
        </ToastProvider>
      </AppContextProvider>
    </>
  );
}

export default MyApp;
