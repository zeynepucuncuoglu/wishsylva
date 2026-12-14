import { useContext } from 'react';
import { PhotoContext, type PhotoContextValue } from './photoContext';

export function usePhotos(): PhotoContextValue {
    const value = useContext(PhotoContext);
    if (value === null) {
        throw new Error('usePhotos must be used inside <PhotoProvider>');
    }
    return value;
}
