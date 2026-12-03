import { homeContent } from "./homeContent";
import { Title } from "../../components/ui/Title";
import { Panel } from "../../components/ui/Panel";
import { CustomCard } from "../../components/ui/CustomCard";

export const Home = () => {
  return (
<>
<Title text="React Playground" />
<Panel colour="primary">
      <CustomCard>
          <p>{homeContent.welcome.line2}</p>
          <p>{homeContent.welcome.line3}</p>
          <p>{homeContent.welcome.line4}</p>
      </CustomCard>
  </Panel>
  <Panel colour="secondary">
      <CustomCard>
          <h2>{homeContent.playground.line1}</h2>
          <p>{homeContent.playground.line2}</p>
          <ul>
            {homeContent.playground.items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
      </CustomCard>
  </Panel>
  <Panel colour="primary">
      <CustomCard>
          <h2>{homeContent.projects.line1}</h2>
          <p>{homeContent.projects.line2}</p>
          <p>{homeContent.projects.line3}</p>
      </CustomCard>
  </Panel>  
  <Panel colour="secondary">
      <CustomCard>
          <h2>{homeContent.ai.line1}</h2>
          <p>{homeContent.ai.line2}</p>
          <p>{homeContent.ai.line3}</p>
          <p>{homeContent.ai.line4}</p>
      </CustomCard>
  </Panel>    
</>
);};