import { Title } from '../../components/ui/Title';
import { Panel } from '../../components/ui/Panel';
import { CustomCard } from '../../components/ui/CustomCard';
import { AcademyList } from '../../components/academy/AcademyList';

const AcademyPage = () => {  
  return (
    <>
      <Title text="Academy Scouting" />

      <Panel colour="primary">
        <CustomCard>
          <p>
            This page evaluates fictional academy players
            using statistical evidence, coach assessments
            and club promotion policies.
          </p>
          <p>
            Agentic AI will retrieve relevant evidence and
            policy requirements to produce grounded promotion
            recommendations.
          </p>
        </CustomCard>
      </Panel>

      <Panel colour="secondary">
        <CustomCard>
          <h2>Academy Players</h2>
            <AcademyList />
        </CustomCard>
      </Panel>
    </>
  );
};

export default AcademyPage;