import { PlayersList } from "../../components/players/PlayersList";
import { Title } from '../../components/ui/Title';
import { Panel } from "../../components/ui/Panel";
import { CustomCard } from "../../components/ui/CustomCard";
import { ScoutingReport } from "../../components/players/ScoutingReport";

const PlayersPage = () => {
    return (
        <>
        <Title text="Players" />
        <Panel colour="primary">
                <CustomCard>
                    <p>
                        This is a page to play around with React interactions with NestJS and the use of LLMs and RAG. In the background, the NestJS service ingests a policy document
                        which is then used to assess players in our database for a fictional promotion strategy.

                        We also include a scouting report, which currently uses data files stored offline, but will soon use APIs to supply the information.

                        The aim here is to learn a bit more about RAG, embeddings and comparison of vectors to provide context along with prompts to an LLM to provide more accurate responses.
                        I'm using Anthropic API for the LLM calls, and Voyage AI for the embeddings. See the NestJS repository in my Github for more info on this.

                        As this is a work in progress, this page is likely to change a bit. The work here is guided, but written by me (not Mr Claude).
                    </p>    
                </CustomCard>
        </Panel>
        <Panel colour="secondary">
                <CustomCard>                
                    <p>This is a standard list of items, to show use of state and rendering, foundational things in React.</p>
                    <PlayersList />
                </CustomCard>
        </Panel>
        <Panel colour="primary">
                <CustomCard>      
                    <p>This generates an AI-powered scouting report for a selected player. The service analyses available player statistics and scouting data, retrieves relevant information from policy documents using semantic search, and provides this context to an AI model (Claude) to generate an evidence-based assessment, highlighting strengths, recommendations and limitations in the available data.</p>
                    <p>Currently, only Haaland, Watkins, Chris Wood and Mateta have data to show here.</p>
                    <ScoutingReport />
                </CustomCard>
        </Panel>        
        </>
    );
};
export default PlayersPage;