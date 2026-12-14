import PixelLoader from '../../components/ui/PixelLoader';
import { MAX_PHOTO_COUNT } from '../../core/images/constants';
import type { UploadFeedback, UploadProgress } from './types';
import { describeUploadFailure } from './uploadMessages';

interface PhotoUploadStatusProps {
    readonly progress: UploadProgress | null;
    readonly feedback: UploadFeedback | null;
    readonly onDismiss: () => void;
}

function plural(count: number, word: string): string {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/**
 * Progress and result messages. The live region is always rendered so screen
 * readers announce changes inside it.
 */
export default function PhotoUploadStatus(props: PhotoUploadStatusProps) {
    const { progress, feedback } = props;

    const isProblem =
        feedback !== null &&
        (feedback.kind !== 'processed' || feedback.rejected.length > 0);

    return (
        <div role="status" aria-live="polite" className="space-y-2">
            {progress !== null && (
                <PixelLoader
                    label={`Processing photo ${Math.min(progress.completed + 1, progress.total)} of ${progress.total}…`}
                    progress={progress}
                />
            )}

            {progress === null && feedback !== null && (
                <div
                    className={`border-l-4 bg-midnight/50 p-3 ${isProblem ? 'border-ember' : 'border-moss'}`}
                >
                    <FeedbackMessage feedback={feedback} />
                    <button
                        type="button"
                        className="mt-2 min-h-9 cursor-pointer text-sm text-mist underline hover:text-starlight"
                        onClick={props.onDismiss}
                    >
                        Dismiss
                    </button>
                </div>
            )}
        </div>
    );
}

function FeedbackMessage(props: { readonly feedback: UploadFeedback }) {
    const { feedback } = props;

    switch (feedback.kind) {
        case 'limit-exceeded':
            return (
                <p>
                    You selected {plural(feedback.selected, 'photo')}, but only{' '}
                    {feedback.remaining} more can be added (limit{' '}
                    {MAX_PHOTO_COUNT}). No photos were added.
                </p>
            );
        case 'unexpected-error':
            return (
                <p>
                    Something went wrong while adding photos. Please try again.
                </p>
            );
        case 'processed':
            return (
                <>
                    {feedback.addedCount > 0 && (
                        <p>Added {plural(feedback.addedCount, 'photo')}.</p>
                    )}
                    {feedback.rejected.length > 0 && (
                        <>
                            <p className="text-ember">
                                {plural(feedback.rejected.length, 'file')}{' '}
                                couldn't be added:
                            </p>
                            <ul className="list-disc pl-5">
                                {feedback.rejected.map((rejection, index) => (
                                    // Rejections are an immutable snapshot that
                                    // is never reordered, so the index is stable.
                                    <li key={index}>
                                        <strong>{rejection.fileName}</strong>:{' '}
                                        {describeUploadFailure(
                                            rejection.reason,
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </>
            );
    }
}
