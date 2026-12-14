import { useContext } from 'react';
import { BoardContext, type BoardContextValue } from './boardContext';

export function useBoard(): BoardContextValue {
    const value = useContext(BoardContext);
    if (value === null) {
        throw new Error('useBoard must be used inside <BoardProvider>');
    }
    return value;
}
