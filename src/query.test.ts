// dom/src/query.test.ts

import { query } from './query'
import { describe, it, expect, beforeEach } from 'vitest'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('query', () => {
  it('one() returns the first match', () => {
    document.body.innerHTML = '<div id="a"></div>'
    expect(query('#a').one().id).toBe('a')
  })

  it('one() throws when not found', () => {
    expect(() => query('#missing').one()).toThrow('❌ Not found: #missing')
  })

  it('all() returns all matches', () => {
    document.body.innerHTML = '<div class="c">1</div><div class="c">2</div>'
    expect(query('.c').all()).toHaveLength(2)
  })

  it('all() throws when no matches', () => {
    expect(() => query('.missing').all()).toThrow('❌ Not found: .missing')
  })

  it('root() scopes the search', () => {
    document.body.innerHTML = `
      <div id="a"><span class="x">1</span></div>
      <div id="b"><span class="x">2</span></div>
    `
    const a = document.getElementById('a')!
    expect(query('.x').root(a).one().textContent).toBe('1')
  })
})
