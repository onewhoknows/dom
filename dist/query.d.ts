/**
 * - Helpful when we know an element is in the DOM and we'd love to access it
 * - We will do the IF element is truthy check and throw an error if the DOM item is not present
 */
export declare function query<T_Element extends Node = HTMLElement>(query: string): QueryReturn<T_Element>;
export declare class QueryReturn<T_Element extends Node = HTMLElement> {
    #private;
    constructor(query: string);
    /** Set the root element. */
    root(el?: Document | HTMLElement): this;
    /** Get first match. */
    one(): T_Element;
    /** Get all matches. */
    all(): NodeListOf<T_Element>;
}
//# sourceMappingURL=query.d.ts.map