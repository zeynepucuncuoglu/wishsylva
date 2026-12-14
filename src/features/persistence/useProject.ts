import { useContext } from 'react';
import { ProjectContext, type ProjectContextValue } from './projectContext';

export function useProject(): ProjectContextValue {
    const value = useContext(ProjectContext);
    if (value === null) {
        throw new Error('useProject must be used inside <ProjectProvider>');
    }
    return value;
}
