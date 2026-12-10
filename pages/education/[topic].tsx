import EducationTopicHubPage from "@/components/EducationTopicHubPage";
import { getEducationTopicServerSideProps } from "@/lib/educationTopicHub";

export default EducationTopicHubPage;
export const getServerSideProps = getEducationTopicServerSideProps;
