import type { PhotoAsset } from '../../core/images/types';
import { buttonClassName } from '../../components/ui/buttonStyles';
import Icon from '../../components/ui/Icon';
import type { PhotoItem } from './types';

interface PhotoPreviewCardProps {
    readonly photo: PhotoItem;
    readonly onRemove: (id: string) => void;
    readonly canRemove: boolean;
    /** When provided (editor), shows an "Add to board" button. */
    readonly onAddToBoard?: (asset: PhotoAsset) => void;
}

export default function PhotoPreviewCard(props: PhotoPreviewCardProps) {
    const { asset, thumbnailUrl } = props.photo;
    const name = asset.file.name;

    return (
        <figure className="relative">
            {/* User photos are never pixelated: default smooth scaling. */}
            <img
                src={thumbnailUrl}
                alt={name}
                width={asset.width}
                height={asset.height}
                decoding="async"
                className="pixel-frame-quiet pixel-frame-sm aspect-square w-full object-cover"
            />
            <button
                type="button"
                aria-label={`Remove ${name}`}
                title={
                    props.canRemove
                        ? `Remove ${name}`
                        : 'Photos can be removed when uploads finish'
                }
                onClick={() => props.onRemove(asset.id)}
                disabled={!props.canRemove}
                className={`${buttonClassName('secondary', 'sm')} absolute -top-1 -right-1 h-9 w-9 px-0! enabled:hover:text-ember`}
            >
                <Icon name="close" scale={1.5} />
            </button>
            {props.onAddToBoard !== undefined && (
                <button
                    type="button"
                    aria-label={`Add ${name} to the board`}
                    title="Add to board"
                    onClick={() => props.onAddToBoard?.(asset)}
                    className={`${buttonClassName('secondary', 'sm')} mt-1 w-full gap-1 text-xs`}
                >
                    <Icon name="plus" scale={1} />
                    Add
                </button>
            )}
        </figure>
    );
}
