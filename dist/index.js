// src/query.ts
function query(query2) {
  return new QueryReturn(query2);
}
var QueryReturn = class {
  #root = document;
  #query;
  constructor(query2) {
    this.#query = query2;
  }
  /** Set the root element. */
  root(el = document) {
    this.#root = el;
    return this;
  }
  /** Get first match. */
  one() {
    const el = this.#root.querySelector(this.#query);
    if (!el) throw new Error("\u274C Not found: " + this.#query);
    return el;
  }
  /** Get all matches. */
  all() {
    const list = this.#root.querySelectorAll(this.#query);
    if (!list.length) throw new Error("\u274C Not found: " + this.#query);
    return list;
  }
};

// node_modules/@onewhoknows/safe-access/dist/index.js
function safeArrayAccess(arr, i) {
  const v = arr[i];
  if (v === void 0) throw new RangeError(`index ${i} out of bounds`);
  return v;
}

// src/dom.ts
function dom(variant, source, templateFirstChildClass) {
  return new DomBuilder(variant, source, templateFirstChildClass);
}
var DomBuilder = class {
  #variant;
  #source;
  #templateClass;
  #ops = [];
  #sourceOp;
  #clone;
  #resolved;
  constructor(variant, source, templateClass) {
    if (variant === "all" && templateClass) {
      throw new Error("\u274C templateFirstChildClass is only supported with variant 'one'");
    }
    this.#variant = variant;
    this.#source = source;
    this.#templateClass = templateClass;
  }
  onSource(mutate) {
    this.#sourceOp = mutate;
    return this;
  }
  on(selector, mutate) {
    this.#ops.push({ selector: toQuery(selector), all: false, mutate });
    return this;
  }
  onAll(selector, mutate) {
    this.#ops.push({ selector: toQuery(selector), all: true, mutate });
    return this;
  }
  clone(position, parent) {
    this.#clone = { position, parent };
    return this;
  }
  run() {
    const resolved = this.#resolve();
    const originals = this.#variant === "one" ? [resolved] : resolved;
    const results = new Array(originals.length);
    const ops = this.#ops;
    for (let i = 0, n = originals.length; i < n; i++) {
      const original = safeArrayAccess(originals, i);
      const target = this.#clone || this.#templateClass ? original.cloneNode(true) : original;
      this.#sourceOp?.(target);
      for (let j = 0, len = ops.length; j < len; j++) {
        const op = safeArrayAccess(ops, j);
        if (op.all) {
          const list = target.querySelectorAll(op.selector);
          if (!list.length) throw new Error(`\u274C Not found: ${op.selector}`);
          for (let k = 0, kLen = list.length; k < kLen; k++) op.mutate(safeArrayAccess(list, k));
        } else {
          const el = target.querySelector(op.selector);
          if (!el) throw new Error(`\u274C Not found: ${op.selector}`);
          op.mutate(el);
        }
      }
      if (this.#clone) {
        const { position, parent } = this.#clone;
        switch (position) {
          case "append":
            parent.appendChild(target);
            break;
          case "prepend":
            parent.insertBefore(target, parent.firstChild);
            break;
          case "before":
            parent.parentNode?.insertBefore(target, parent);
            break;
          case "after":
            parent.parentNode?.insertBefore(target, parent.nextSibling);
            break;
        }
      }
      results[i] = target;
    }
    return this.#variant === "one" ? results[0] : results;
  }
  #resolve() {
    if (this.#resolved) return this.#resolved;
    if (this.#variant === "one") {
      if (this.#source instanceof HTMLElement) {
        return this.#resolved = this.#source;
      }
      const q = toQuery(this.#source);
      if (this.#templateClass) {
        const tpl = query(q).one();
        const first = tpl.content.firstElementChild;
        if (!(first instanceof this.#templateClass)) {
          throw new Error(`\u274C Expected ${this.#templateClass.name} as first child of template ${q}`);
        }
        return this.#resolved = first;
      }
      return this.#resolved = query(q).one();
    }
    const list = this.#source instanceof HTMLElement ? [this.#source] : Array.from(query(toQuery(this.#source)).all());
    return this.#resolved = list;
  }
};
function toQuery(s) {
  if (typeof s === "string") return s;
  if (s instanceof HTMLElement) throw new Error("\u274C Cannot derive a query from an HTMLElement");
  const q = s.query;
  return typeof q === "function" ? q() : q;
}
export {
  DomBuilder,
  QueryReturn,
  dom,
  query
};
