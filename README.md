# @onewhoknows/dom

![Coverage](badges/coverage-total.svg)

DOM manipulation is scary because HTML and TypeScript live in two different files that can drift apart over time. `document.querySelector('#foo')` returns `Element | null`, so TypeScript forces us to handle the null case at *every* call site — even when we know the element is there. The result is either a pile of boilerplate:

```ts
const el = document.querySelector<HTMLDivElement>('#comment')
if (!el) throw new Error('missing #comment')
el.textContent = message
```

…or a `!` that turns off the safety you wanted in the first place:

```ts
document.querySelector<HTMLDivElement>('#comment')!.textContent = message
```



## `query()` — typed element access without the boilerplate

```ts
import { query } from '@onewhoknows/dom'
```

`query()` does what `document.querySelector` does, except it makes the "this should exist" assumption explicit. It returns the element typed as `T` (your generic), so callers get the specific element type they expect. When the element is missing, we get a clear runtime error instead of a silent `null` that explodes later.

```ts
// Before — boilerplate at every call site
const el = document.querySelector<HTMLDivElement>('#comment')
if (!el) throw new Error('missing #comment')
el.textContent = message

// After — one line, typed, throws if missing
query<HTMLDivElement>('#comment').one().textContent = message
```

**The point:** if your HTML renames `#login` to `#signin` and you forget to update the TS, `query('#login').one()` throws `❌ Not found: #login` at the exact line that assumed it was there. That's the comfort — HTML/TS drift becomes a runtime error *at the boundary*, not a silent `null` three files later.

```ts
const items = query<HTMLLIElement>('[data-todo]').all()

for (const item of items) {
  item.classList.add('stale')
}
```

**When not to use it:** if an element is legitimately optional, use plain `document.querySelector` and handle the null yourself. `query()` is for cases where a missing element is a bug.

```ts
// With scoping
const card = query<HTMLDivElement>('#card').one()
const profiles = query<HTMLAnchorElement>('[data-profile]').root(card).all()
```

## `dom()` — chainable query + clone + mutate

```ts
import { dom } from '@onewhoknows/dom'
```

`dom()` builds a pipeline of operations and runs them in order. Under the hood every selector goes through `query()`, so the same "throw if missing" guarantee applies to every step. The builder separates three concerns that usually get tangled:

- **Querying** — which element are we acting on?
- **Cloning** — are we editing the original or a copy?
- **Mutating** — what do we change?

```ts
dom('one', '#comment-template', HTMLDivElement)
  .on('[data-message]', el => el.textContent = message)
  .on('[data-name]', el => el.textContent = `${firstName} ${lastName}`)
  .clone('append', commentsContainer)
  .run()
```

### `dom('one', source, templateFirstChildClass?)`

Act on a single element. Returns `.run()` result typed as the element itself.

- `source` — selector string, an `HTMLElement`, or a query-like object (`{ query: string | (() => string) }`)
- `templateFirstChildClass` — required when `source` targets a `<template>`; because `<template>.content` is inert, `querySelector` can't reach into it, so this tells `dom()` which element class to expect as the template's first child. Used to validate the shape at runtime.

### `dom('all', source)`

Act on every match. Returns `.run()` result typed as `T[]`.

### Chainable methods

| Method | What it does |
|---|---|
| `.onSource(fn)` | Run `fn(el)` on the resolved element itself, before any `.on()` ops |
| `.on(selector, fn)` | Run `fn(el)` on the **first descendant** match; throws if not found |
| `.onAll(selector, fn)` | Run `fn(el)` on **every descendant** match; throws if none |
| `.clone(position, parent)` | Clone the element and insert into `parent`. `position` = `'append'` \| `'prepend'` \| `'before'` \| `'after'` |
| `.run()` | Execute everything. Returns the element (`'one'`) or array (`'all'`) that was edited |

Every `.on()` / `.onAll()` selector is resolved through `query()` internally, so "not found" surfaces as a clear error naming the selector. **Template mode always clones** — the template's content is never mutated. Direct mode edits in place unless `.clone()` is called.

**Note on `.on()` vs `.onSource()`:** `.on()` searches *descendants only* — `querySelector` never matches the element it's called on. To mutate the resolved element itself, use `.onSource()`.

## Examples

### Update every match

```ts
dom('all', '[data-comment]')
  .onSource(el => el.classList.add('read'))
  .run()
```

### Clone a template into a container

```ts
dom('one', '#comment-template', HTMLDivElement)
  .on('[data-message]', el => el.textContent = message)
  .on('[data-name]', el => el.textContent = `${firstName} ${lastName}`)
  .clone('append', commentsContainer)
  .run()
```

### Multiple ops on one element

```ts
dom('one', '#card')
  .on('h2', el => el.textContent = title)
  .onAll('li', el => el.classList.add('hidden'))
  .onSource(el => el.removeAttribute('hidden'))
  .run()
```

## Install

```bash
npm i github:onewhoknows/dom#<commit-hash>
```

## License

MIT
