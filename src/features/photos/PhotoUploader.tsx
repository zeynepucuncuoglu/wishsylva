import {
    MAX_FILE_SIZE_BYTES,
    MAX_PHOTO_COUNT,
} from '../../core/images/constants';
import Icon from '../../components/ui/Icon';
import PixelArt from '../../components/ui/PixelArt';

interface PhotoUploaderProps {
    readonly onFilesSelected: (files: File[]) => void;
    readonly disabled?: boolean;
    /** 'large' on the welcome page, 'compact' in the editor panel. */
    readonly size?: 'large' | 'compact';
}

/**
 * The native file input, visually hidden inside a large label so the whole
 * area opens the picker (and keyboard focus shows on the area).
 */
export default function PhotoUploader(props: PhotoUploaderProps) {
    const isLarge = (props.size ?? 'large') === 'large';
    const maxMb = Math.round(MAX_FILE_SIZE_BYTES / 1_000_000);
    return (
        <label
            className={`flex cursor-pointer items-center justify-center border-2 border-dashed border-moss/70 bg-midnight/45 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-starlight has-enabled:hover:border-starlight has-enabled:hover:bg-midnight/65 has-disabled:cursor-not-allowed has-disabled:opacity-50 ${isLarge ? 'min-h-48 flex-col gap-3 p-5 text-center' : 'min-h-16 gap-3 p-3 text-left'}`}
        >
            {isLarge ? (
                <PixelArt name="upload" scale={3} />
            ) : (
                <Icon name="photo" scale={3} className="shrink-0 text-glow" />
            )}
            <span
                className={`flex min-w-0 flex-col ${isLarge ? 'gap-1' : 'gap-0.5'}`}
            >
                <span
                    className={`font-semibold ${isLarge ? 'font-pixel text-xl' : ''}`}
                >
                    {isLarge ? 'Choose photos to upload' : 'Add photos'}
                </span>
                <span className="text-sm text-balance text-mist">
                    JPEG, PNG and more · up to {MAX_PHOTO_COUNT} photos, {maxMb}{' '}
                    MB each
                </span>
                <span className="text-sm text-balance text-mist">
                    HEIC only in browsers that can open it, such as Safari
                </span>
                <span className="text-sm text-mist">
                    Photos are processed in your browser
                </span>
            </span>
            <input
                type="file"
                accept="image/*,.heic,.heif"
                multiple
                disabled={props.disabled}
                className="sr-only"
                onChange={(event) => {
                    const files = event.currentTarget.files;
                    if (files && files.length > 0) {
                        props.onFilesSelected(Array.from(files));
                    }
                    event.currentTarget.value = '';
                }}
            />
        </label>
    );
}
