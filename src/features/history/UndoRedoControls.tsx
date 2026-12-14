import { useEffect } from 'react';
import Button from '../../components/ui/Button';
import { useHistory } from './useHistory';

interface UndoRedoControlsProps {
    /** False while a dialog is open: shortcuts then belong to the dialog. */
    readonly shortcutsEnabled?: boolean;
    /** Icon-only buttons (editor header); names stay "Undo" / "Redo". */
    readonly compact?: boolean;
}

const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * Undo/Redo buttons and shortcuts: ⌘Z / ⇧⌘Z on Apple devices,
 * Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y elsewhere. Text fields keep their own
 * undo.
 */
export default function UndoRedoControls(props: UndoRedoControlsProps) {
    const history = useHistory();
    const { undo, redo } = history;
    const enabled = props.shortcutsEnabled ?? true;

    useEffect(() => {
        if (!enabled) {
            return;
        }
        function handleKeyDown(event: KeyboardEvent) {
            const modifier = isMac ? event.metaKey : event.ctrlKey;
            if (!modifier || event.altKey || isEditableTarget(event.target)) {
                return;
            }
            const key = event.key.toLowerCase();
            if (key === 'z' && !event.shiftKey) {
                event.preventDefault();
                undo();
            } else if (
                (key === 'z' && event.shiftKey) ||
                (key === 'y' && !isMac)
            ) {
                event.preventDefault();
                redo();
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [enabled, undo, redo]);

    const undoShortcut = isMac ? 'Meta+Z' : 'Control+Z';
    const redoShortcut = isMac ? 'Meta+Shift+Z' : 'Control+Shift+Z Control+Y';

    return (
        <div
            role="group"
            aria-label="History"
            className={`flex ${props.compact === true ? 'gap-1.5' : 'gap-2'}`}
        >
            <Button
                icon="undo"
                iconOnly={props.compact}
                disabled={!history.canUndo}
                onClick={undo}
                aria-keyshortcuts={undoShortcut}
                title={
                    history.undoLabel === null
                        ? 'Nothing to undo'
                        : `Undo: ${history.undoLabel}`
                }
            >
                Undo
            </Button>
            <Button
                icon="redo"
                iconOnly={props.compact}
                disabled={!history.canRedo}
                onClick={redo}
                aria-keyshortcuts={redoShortcut}
                title={
                    history.redoLabel === null
                        ? 'Nothing to redo'
                        : `Redo: ${history.redoLabel}`
                }
            >
                Redo
            </Button>
        </div>
    );
}

function isEditableTarget(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
            target.tagName === 'TEXTAREA' ||
            (target.tagName === 'INPUT' &&
                !['range', 'checkbox', 'radio', 'button'].includes(
                    (target as HTMLInputElement).type,
                )))
    );
}
