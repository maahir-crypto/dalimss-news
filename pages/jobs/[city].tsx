import JobsHubPage from "@/components/JobsHubPage";
import {
  makeJobsHubServerSideProps,
  type JobsHubCity,
  type JobsHubProps,
} from "@/lib/jobsHub";
import type { GetServerSideProps } from "next";

export default JobsHubPage;

export const getServerSideProps: GetServerSideProps<
  JobsHubProps & { jobsCity: "varanasi" | "gurgaon" }
> = async (context) => {
  const raw = context.params?.city;
  const cityParam = typeof raw === "string" ? raw.toLowerCase() : "";
  if (cityParam === "gurgaon") {
    return { redirect: { destination: "/jobs/gurugram", permanent: true } };
  }
  const city: JobsHubCity =
    cityParam === "varanasi" || cityParam === "gurugram" ? cityParam : null;
  if (!city) return { notFound: true };
  const result = await makeJobsHubServerSideProps(city)(context);
  if ("props" in result) {
    const props = await result.props;
    return {
      props: {
        ...props,
        jobsCity: city === "gurugram" ? "gurgaon" : "varanasi",
      },
    };
  }
  return result;
};
