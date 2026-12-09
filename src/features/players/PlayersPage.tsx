import { PlayersList } from "../../components/players/PlayersList";
import { Title } from '../../components/ui/Title';
import { Panel } from "../../components/ui/Panel";
import { CustomCard } from "../../components/ui/CustomCard";

const PlayersPage = () => {
    return (
        <>
        <Title text="World Cup Players" />
        <Panel colour="primary">
                <CustomCard>
                    <p>
                        This is a page to play around with React, state management, CRUD and NestJS API integration. It pulls data from a NestJS service backed by a Postgres database.
                    </p>    
                </CustomCard>
        </Panel>
        <Panel colour="secondary">
                <CustomCard>                
                    <p>This is a standard list of items, to show use of state and rendering, foundational things in React.</p>
                    <PlayersList />
                </CustomCard>
        </Panel>      
        </>
    );
};
export default PlayersPage;