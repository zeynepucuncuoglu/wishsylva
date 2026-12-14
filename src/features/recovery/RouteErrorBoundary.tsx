import { Component, type ReactNode } from 'react';
import PageErrorScreen from './PageErrorScreen';

interface RouteErrorBoundaryProps {
    readonly children: ReactNode;
}

interface RouteErrorBoundaryState {
    readonly error: unknown;
    readonly hasError: boolean;
}

/**
 * Catches a page that fails to load (a lazily loaded chunk that cannot be
 * fetched) or to render, and shows a recovery screen instead of a blank
 * page. Give it a `key` per route so navigating elsewhere resets it.
 */
export default class RouteErrorBoundary extends Component<
    RouteErrorBoundaryProps,
    RouteErrorBoundaryState
> {
    state: RouteErrorBoundaryState = { error: null, hasError: false };

    static getDerivedStateFromError(error: unknown): RouteErrorBoundaryState {
        return { error, hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return <PageErrorScreen error={this.state.error} />;
        }
        return this.props.children;
    }
}
