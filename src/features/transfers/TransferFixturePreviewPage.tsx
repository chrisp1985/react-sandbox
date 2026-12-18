import { useState } from 'react';
import { Alert, AlertTitle, Stack, Tab, Tabs } from '@mui/material';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';

import { Panel } from '../../components/ui/Panel';
import { CustomCard } from '../../components/ui/CustomCard';
import { TransferReport } from './components/TransferReport';
import {
    FIXTURE_INSUFFICIENT_EVIDENCE_RUN,
    FIXTURE_RECOMMENDATIONS_RUN,
} from './fixtures/transferAnalysisFixtures';

/** Marks every fixture rendering so it cannot pass for a live analysis. */
export const FixtureBanner = () => (
    <Alert
        severity="error"
        variant="filled"
        icon={<ScienceOutlinedIcon />}
        data-testid="fixture-banner"
    >
        <AlertTitle>TEST FIXTURE: NOT A LIVE ANALYSIS</AlertTitle>
        Fictional data for checking how the report renders. These are not football
        recommendations and describe no real club or player.
    </Alert>
);

/**
 * Development-only preview of the transfer report with test fixtures. The
 * route is registered only when import.meta.env.DEV is true, so it is not
 * part of production builds.
 */
const TransferFixturePreviewPage = () => {
    const [tab, setTab] = useState<'recommendations' | 'insufficient'>('recommendations');

    return (
        <Panel colour="secondary">
            <CustomCard>
                <Stack spacing={3}>
                    <FixtureBanner />
                    <Tabs value={tab} onChange={(_, value: typeof tab) => setTab(value)}>
                        <Tab value="recommendations" label="Fixture: recommendations" />
                        <Tab value="insufficient" label="Fixture: insufficient evidence" />
                    </Tabs>
                    <TransferReport
                        run={
                            tab === 'recommendations'
                                ? FIXTURE_RECOMMENDATIONS_RUN
                                : FIXTURE_INSUFFICIENT_EVIDENCE_RUN
                        }
                        clubs={[]}
                        banner={<FixtureBanner />}
                    />
                </Stack>
            </CustomCard>
        </Panel>
    );
};

export default TransferFixturePreviewPage;
