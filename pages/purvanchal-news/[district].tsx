import PurvanchalHubPage from "@/components/PurvanchalHubPage";
import { makePurvanchalHubServerSideProps } from "@/lib/purvanchalHub";

export default PurvanchalHubPage;
export const getServerSideProps = makePurvanchalHubServerSideProps(true);
