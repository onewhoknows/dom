export declare function dom<T_First extends HTMLElement = HTMLDivElement>(// Overload: variant = 'one'
variant: 'one', source: DomSource, templateFirstChildClass?: ElementClass<T_First>): DomBuilder<'one', T_First>;
export declare function dom<T_First extends HTMLElement = HTMLElement>(// Overload: variant = 'all'
variant: 'all', source: DomSource): DomBuilder<'all', T_First>;
export declare class DomBuilder<T_DomVariant extends DomVariant = 'one', T_First extends HTMLElement = HTMLElement> {
    #private;
    constructor(variant: T_DomVariant, source: DomSource, templateClass?: ElementClass<T_First>);
    onSource(mutate: Mutate<T_First>): this;
    on<T extends HTMLElement = HTMLElement>(selector: DomSource, mutate: Mutate<T>): this;
    onAll<T extends HTMLElement = HTMLElement>(selector: DomSource, mutate: Mutate<T>): this;
    clone(position: DomPosition, parent: HTMLElement): this;
    run(): T_DomVariant extends 'one' ? T_First : T_First[];
}
export type DomSource = string | HTMLElement;
export type DomVariant = 'one' | 'all';
export type DomPosition = 'append' | 'prepend' | 'before' | 'after';
export type ElementClass<T_First extends HTMLElement> = {
    new (): T_First;
};
type Mutate<T extends HTMLElement> = (el: T) => void;
export {};
//# sourceMappingURL=dom.d.ts.map