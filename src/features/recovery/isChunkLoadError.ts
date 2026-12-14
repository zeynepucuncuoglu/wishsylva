/**
 * Messages browsers and Vite use when a lazily loaded part of the app
 * cannot be fetched: a dropped connection, or files removed by a newer
 * deployment while this page was open.
 */
const CHUNK_LOAD_MESSAGES = [
    // Chrome, Edge
    'Failed to fetch dynamically imported module',
    // Firefox
    'error loading dynamically imported module',
    // Safari
    'Importing a module script failed',
    // Vite, when a chunk's CSS or preloaded dependency fails
    'Unable to preload CSS',
];

export function isChunkLoadError(error: unknown): boolean {
    if (!(error instanceof Error)) {
        return false;
    }
    const message = error.message.toLowerCase();
    return CHUNK_LOAD_MESSAGES.some((known) =>
        message.includes(known.toLowerCase()),
    );
}
