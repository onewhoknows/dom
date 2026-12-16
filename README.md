# @onewhoknows/dom


[![Coverage](vitest/badge.svg)]()


Find DOM elements, update them and throw clear TypeScript errors when an element is missing


## `query()`
- Wraps `querySelector` and `querySelectorAll`
- Throws an `Error` (`❌ Not found: <selector>`) if nothing matches
- Accepts a generic type (defaults to `HTMLElement`) so the return value is types
- Find one element:
  ```ts
  const btn = query<HTMLButtonElement>('#submit-btn').one() // throws with "❌ Not found: #submit-btn" if missing
  btn.disabled = false
  ```
- Find all elements:
  ```ts
  const comments = query<HTMLDivElement>('[data-comment]').all() // returns a NodeListOf<T> and throws "❌ Not found: <selector>" if the list is empty
  comments.forEach(c => c.classList.remove('hidden'))
  ```
- By default, `query()` searches `document`, call `.root(container)` to search only inside `container`
  ```ts
  import { query } from '@onewhoknows/dom'

  const modal = query<HTMLDivElement>('#edit-modal').one()
  const input = query<HTMLInputElement>('input[name="title"]').root(modal).one()

  input.focus()
  ```
- When NOT to use `query()`
    - If an element is genuinely optional, use `document.querySelector`
- When to use `query()`
    - If a missing element means the HTML and TypeScript are out of sync


## `<template />`
- A <`template />` element holds HTML markup that the browser parses but does not render on the page until our code clones its content and inserts it into the DOM
- Lets us keep clean, reusable markup blueprints right in our HTML, complete with child elements, classes, and attributes


## `dom()`
- Update one element and its children:
  ```ts
  import { dom } from '@onewhoknows/dom'

  dom('one', '#user-profile') // find 'one' elements that matches query('#user-profile') and throw if it is not found
    .onSource(card => card.classList.remove('hidden')) // onSource() updates the source (#user-profile) element
    .on('[data-username]', el => el.textContent = '@alex') // on() finds the one element and throws if it's not found
    .onAll('[data-badge]', el => el.classList.add('active')) // onAll() finds all the elements and throws if none are found
    .run() // performs the DOM updates, optimally, all at once
  ```
- Update all matching elements:
  ```ts
  dom('all', '[data-notification="unread"]') // find 'all' elements that match query('[data-notification="unread"]') and throw if none are found
    .onSource(item => { // onSource() updates the source ([data-notification]) element
      item.dataset.notification = 'read'
      item.classList.remove('font-bold')
    })
    .run()
  ```
- Clone a `<template>`, update its children and append it to the dom:
    - TSX
      ```tsx
      <ul id="comments"></ul>

      <template id="template-comment">
        <li class="comment">
          <strong data-author />
          <p data-message />
        </li>
      </template>
      ```
    - Typescript
        ```ts
        const elComments = query<HTMLUListElement>('#comments').one()
        const elComment = query<HTMLTemplateElement>('#template-comment').one()
        const dbComments = [{ author: 'Sam', message: 'Aloha' }, { author: 'Christopher', message: 'Hi' }]

        for (const c of dbComments) {
          dom('one', elComment, HTMLLIElement) // 'one' means we are updating one item, elComment is the element we are updating and HTMLLIElement is the class for the first element w/in the elComment <template />
            .on('[data-author]', el => el.textContent = c.author)
            .on('[data-message]', el => el.textContent = c.message)
            .clone('append', elComments)
            .run()
        }
        ```
- Chainable methods
  | Method | What it does |
  |---|---|
  | `.onSource(fn)` | Runs `fn(el)` on the target element itself (or cloned template element) |
  | `.on(selector, fn)` | Finds the **first** matching element *inside* the target and runs `fn(el)`. Throws if not found. |
  | `.onAll(selector, fn)` | Finds **all** matching elements *inside* the target and runs `fn(el)` on each. Throws if none match. |
  | `.clone(position, parent)` | Clones the target and inserts it based on `position` which can be: `'append'`, `'prepend'`, `'before'`, or `'after'`. |
  | `.run()` | Runs the steps and returns the resulting element (`'one'`) or array of elements (`'all'`). |
- **Note:** `.on()` and `.onAll()` search **inside** the target element (`target.querySelector` / `target.querySelectorAll`), not the whole `document` and not the target element itself. Use `.onSource()` to edit the target element itself.


## Install
- npm: `npm install @onewhoknows/dom`
- pnpm: `pnpm add @onewhoknows/dom`
- yarn: `yarn add @onewhoknows/dom`
- bun: `bun add @onewhoknows/dom`
- deno: `deno add npm:@onewhoknows/dom`


## License
- MIT
