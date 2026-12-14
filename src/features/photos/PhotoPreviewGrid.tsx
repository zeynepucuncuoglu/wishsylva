import type { PhotoAsset } from '../../core/images/types';
import PhotoPreviewCard from './PhotoPreviewCard';
import type { PhotoItem } from './types';

interface PhotoPreviewGridProps {
    readonly photos: readonly PhotoItem[];
    readonly onRemove: (id: string) => void;
    /** False while uploads are processing. */
    readonly canRemove: boolean;
    readonly onAddToBoard?: (asset: PhotoAsset) => void;
}

export default function PhotoPreviewGrid(props: PhotoPreviewGridProps) {
    if (props.photos.length === 0) {
        return <p className="text-mist">No photos yet.</p>;
    }

    return (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-3">
            {props.photos.map((photo) => (
                <li key={photo.asset.id}>
                    <PhotoPreviewCard
                        photo={photo}
                        onRemove={props.onRemove}
                        canRemove={props.canRemove}
                        onAddToBoard={props.onAddToBoard}
                    />
                </li>
            ))}
        </ul>
    );
}
