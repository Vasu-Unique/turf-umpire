import { AnyRoute, AnyRouteMatch } from '@tanstack/router-core';
export declare function getStatusColor(match: AnyRouteMatch): "yellow" | "green" | "red" | "purple" | "blue";
export declare function getRouteStatusColor(matches: Array<AnyRouteMatch>, route: AnyRoute): "yellow" | "green" | "red" | "purple" | "blue" | "gray";
export type RscSlotUsageEvent = {
    slot: string;
    args?: Array<any>;
};
export type ServerComponentType = 'compositeSource' | 'renderableValue' | null;
/**
 * Checks if a value is any kind of server component
 */
export declare const isServerComponent: (value: unknown) => boolean;
/**
 * Gets the type of server component.
 * - RENDERABLE_RSC === true → renderable (from renderServerComponent)
 * - RENDERABLE_RSC === false or not present → composite (from createCompositeComponent)
 */
export declare const getServerComponentType: (value: unknown) => ServerComponentType;
/**
 * Gets the slot names from a composite server component (dev only)
 */
export declare const getServerComponentSlots: (value: unknown) => Array<string>;
export declare const getServerComponentSlotUsages: (value: unknown) => Array<RscSlotUsageEvent>;
export declare const getServerComponentSlotUsageSummary: (value: unknown) => Record<string, {
    count: number;
    invocations: Array<Array<any>>;
}>;
/**
 * Displays a string regardless the type of the data
 * @param {unknown} value Value to be stringified
 */
export declare const displayValue: (value: unknown) => string;
export declare function multiSortBy<T>(arr: Array<T>, accessors?: Array<(item: T) => any>): Array<T>;
