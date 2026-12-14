import { Route, Routes, Navigate, useLocation } from 'react-router';
import WelcomePage from './pages/WelcomePage';
import { lazy, Suspense, type ReactNode } from 'react';
import PhotoProvider from './features/photos/PhotoProvider';
import BoardProvider from './features/board/BoardProvider';
import ProjectProvider from './features/persistence/ProjectProvider';
import HistoryProvider from './features/history/HistoryProvider';
import LoadingScreen from './components/ui/LoadingScreen';
import RouteErrorBoundary from './features/recovery/RouteErrorBoundary';
const EditorPage = lazy(() => import('./pages/EditorPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const LicensesPage = lazy(() => import('./pages/LicensesPage'));

function Lazy(props: { readonly label: string; readonly children: ReactNode }) {
    return (
        <Suspense fallback={<LoadingScreen label={props.label} />}>
            {props.children}
        </Suspense>
    );
}

function App() {
    const { pathname } = useLocation();
    // ProjectProvider restores the saved project before any route renders,
    // so pages (and the editor's redirect check) see restored data. The
    // error boundary sits inside it so its recovery screen can check that
    // changes are saved before offering a reload; keyed by path, it resets
    // when the user navigates elsewhere.
    return (
        <PhotoProvider>
            <BoardProvider>
                <HistoryProvider>
                    <ProjectProvider>
                        <RouteErrorBoundary key={pathname}>
                            <Routes>
                                <Route path="/" element={<WelcomePage />} />
                                <Route
                                    path="/editor"
                                    element={
                                        <Lazy label="Opening the editor…">
                                            <EditorPage />
                                        </Lazy>
                                    }
                                />
                                <Route
                                    path="/privacy"
                                    element={
                                        <Lazy label="Opening…">
                                            <PrivacyPage />
                                        </Lazy>
                                    }
                                />
                                <Route
                                    path="/licenses"
                                    element={
                                        <Lazy label="Opening…">
                                            <LicensesPage />
                                        </Lazy>
                                    }
                                />
                                <Route
                                    path="*"
                                    element={<Navigate to="/" replace />}
                                />
                            </Routes>
                        </RouteErrorBoundary>
                    </ProjectProvider>
                </HistoryProvider>
            </BoardProvider>
        </PhotoProvider>
    );
}

export default App;
