import EducationTopicHubPage from "@/components/EducationTopicHubPage";
import { getEducationTopicServerSideProps } from "@/lib/educationTopicHub";
import type { GetServerSideProps } from "next";
import { hasSessionCookie } from "@/lib/publicCache";

export default EducationTopicHubPage;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const result = await getEducationTopicServerSideProps(context);
  if (!hasSessionCookie(context.req.headers.cookie)) {
    context.res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );
  }
  return result;
};
