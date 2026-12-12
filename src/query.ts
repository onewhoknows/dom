// dom/src/query.ts

/** 
 * - Helpful when we know an element is in the DOM and we'd love to access it 
 * - We will do the IF element is truthy check and throw an error if the DOM item is not present
 */
export function query<T_Element extends Node = HTMLElement>(query: string): QueryReturn<T_Element> {
  return new QueryReturn<T_Element>(query)
}

export class QueryReturn<T_Element extends Node = HTMLElement> {
  #root: Document | HTMLElement = document
  #query: string

  constructor(query: string) {
    this.#query = query
  }

  /** Set the root element. */
  root(el: Document | HTMLElement = document): this {
    this.#root = el
    return this
  }

  /** Get first match. */
  one(): T_Element {
    // cast: merged Element type (DOM + CF Workers) makes the generic
    // constraint unsatisfiable for HTMLSelectElement; trust the caller
    const el = this.#root.querySelector(this.#query) as T_Element | null
    if (!el) throw new Error('❌ Not found: ' + this.#query)
    return el
  }

  /** Get all matches. */
  all(): NodeListOf<T_Element> {
    const list = this.#root.querySelectorAll(this.#query) as unknown as NodeListOf<T_Element>
    if (!list.length) throw new Error('❌ Not found: ' + this.#query)
    return list
  }
}
