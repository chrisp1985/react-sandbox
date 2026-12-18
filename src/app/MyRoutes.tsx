import { FilmList } from '../features/films/FilmList.tsx'
import { Routes, Route, Navigate } from 'react-router-dom';
import { Home } from '../features/home/Home.tsx';
import { Profile } from '../features/profile/Profile.tsx';
import { NFLSearch } from '../features/nfl/NFLSearch.tsx';
import { RandMRest } from '../features/rickmorty/RandMRest.tsx';
import ElexonBMRSPage from '../features/energy/ElexonBMRSPage.tsx';
import PlayersPage from '../features/players/PlayersPage.tsx';
import AcademyPage from '../features/academy/AcademyPage.jsx';
import TransferAnalysisPage from '../features/transfers/TransferAnalysisPage.tsx';
import { lazy, Suspense } from 'react';

// Test-fixture preview of the transfer report: development builds only.
const TransferFixturePreviewPage = import.meta.env.DEV
    ? lazy(() => import('../features/transfers/TransferFixturePreviewPage.tsx'))
    : null;

export const MyRoutes = () => {
    return (
        <>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/projects/films" element={<FilmList />} />
            <Route path="/projects/nfl" element={<NFLSearch />} />       
            <Route path="/projects/randmrest" element={<RandMRest />} />
            <Route path="/projects/elexon" element={<ElexonBMRSPage />} />
            <Route path="/projects/players" element={<PlayersPage />} />
            <Route path="/projects/academy" element={<AcademyPage />} />
            <Route path="/projects/transfers" element={<TransferAnalysisPage />} />
            {TransferFixturePreviewPage && (
              <Route
                path="/projects/transfers/fixtures"
                element={
                  <Suspense fallback={null}>
                    <TransferFixturePreviewPage />
                  </Suspense>
                }
              />
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </>
    )};