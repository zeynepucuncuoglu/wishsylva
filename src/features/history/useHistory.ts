import { useContext } from 'react';
import { HistoryContext, type HistoryContextValue } from './historyContext';

export function useHistory(): HistoryContextValue {
    const value = useContext(HistoryContext);
    if (value === null) {
        throw new Error('useHistory must be used inside <HistoryProvider>');
    }
    return value;
}
