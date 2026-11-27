import { default as React } from 'react';
import { AnyRouter } from '@tanstack/react-router';
export interface TanStackRouterDevtoolsPanelOptions {
    /**
     * The standard React style object used to style a component with inline styles
     */
    style?: any;
    /**
     * The standard React class property used to style a component with classes
     */
    className?: string;
    /**
     * A boolean variable indicating whether the panel is open or closed
     */
    isOpen?: boolean;
    /**
     * A function that toggles the open and close state of the panel
     */
    setIsOpen?: (isOpen: boolean) => void;
    /**
     * Handles the opening and closing the devtools panel
     */
    handleDragStart?: (e: any) => void;
    /**
     * A boolean variable indicating if the "lite" version of the library is being used
     */
    router?: AnyRouter;
    /**
     * Use this to attach the devtool's styles to specific element in the DOM.
     */
    shadowDOMTarget?: ShadowRoot;
    /**
     * The Trusted Types policy the devtools use to create their HTML templates.
     * Pass one when your page enforces `require-trusted-types-for 'script'`.
     * The devtools only pass it their own markup.
     */
    trustedTypesPolicy?: {
        createHTML: (html: string) => unknown;
    };
}
export declare const TanStackRouterDevtoolsPanel: React.FC<TanStackRouterDevtoolsPanelOptions>;
