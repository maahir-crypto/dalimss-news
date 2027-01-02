import { GetServerSideProps } from "next";
import { LLMS_CACHE_CONTROL, setCrawlerFileCache } from "@/lib/publicCache";
import { buildLlmsFull, latestArticleLines } from "@/lib/llms";
import { deskArticleMarkdown } from "@/lib/llmsDesks";

const LlmsFullTxt = () => null;

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const [lines, deskStories] = await Promise.all([
    latestArticleLines(200),
    deskArticleMarkdown(10),
  ]);
  const full = buildLlmsFull(lines);
  const body = deskStories
    ? full.replace("## Articles", () => deskStories + String.fromCharCode(10, 10) + "## Articles")
    : full;

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  setCrawlerFileCache(req, res, LLMS_CACHE_CONTROL);
  res.write(body);
  res.end();

  return { props: {} };
};

export default LlmsFullTxt;
