import JobsHubPage from "@/components/JobsHubPage";
import { makeJobsHubServerSideProps } from "@/lib/jobsHub";

export default JobsHubPage;

export const getServerSideProps = makeJobsHubServerSideProps(null);
