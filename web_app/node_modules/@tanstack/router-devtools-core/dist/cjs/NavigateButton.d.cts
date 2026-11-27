import { AnyRouter, NavigateOptions } from '@tanstack/router-core';
import { Accessor } from 'solid-js';
interface Props extends NavigateOptions {
    router: Accessor<AnyRouter>;
}
export declare function NavigateButton(props: Props): import("@solidjs/web").JSX.Element;
export {};
