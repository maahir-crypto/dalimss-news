import Document, { Html, Head, Main, NextScript } from "next/document";
import { appleItunesAppContent } from "@/lib/appleAppArgument";

class MyDocument extends Document {
  render() {
    const nextData = this.props.__NEXT_DATA__;
    const page = nextData.page;
    const pageProps = nextData.props?.pageProps as
      | {
          htmlLang?: unknown;
          article?: {
            title?: string | null;
            slug?: string | null;
            category?: string | null;
            tags?: string | null;
            language?: string | null;
          } | null;
          jobsCity?: "varanasi" | "gurgaon" | null;
        }
      | undefined;
    // Identify if this is a web story page (excluding edit/new pages)
    const isStory =
      page.startsWith("/stories/") &&
      !page.includes("/edit") &&
      !page.includes("/new");
    const lang = pageProps?.htmlLang === "hi" ? "hi" : "en";
    const itunesApp = appleItunesAppContent({
      page,
      query: nextData.query as Record<string, unknown>,
      pageProps,
    });

    return (
      <Html lang={lang} {...(isStory ? { amp: "" } : {})}>
        <Head>
          <meta name="apple-itunes-app" content={itunesApp} />
        </Head>
        {/* google-anno-skip opts the page out of AdSense ad intents
            (chips, anchors, and intent links). Regular AdSense units,
            Auto ads, and the loader are unchanged. */}
        <body className="google-anno-skip">
          <Main />
          {!isStory && <NextScript />}
        </body>
      </Html>
    );
  }
}

export default MyDocument;
