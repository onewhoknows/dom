// dom/src/dom.test.ts

import { dom, DomBuilder } from './dom'
import { describe, it, expect, beforeEach } from 'vitest'

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('dom variant "one"', () => {
  it('returns the first match', () => {
    document.body.innerHTML = '<div id="a"></div><div id="a"></div>'
    expect(dom('one', '#a').run().id).toBe('a')
  })

  it('accepts an HTMLElement source directly', () => {
    const el = document.createElement('div')
    expect(dom('one', el).run()).toBe(el)
  })

  it('caches resolution across run() calls', () => {
    document.body.innerHTML = '<div id="a"></div>'
    const builder = dom('one', '#a')
    expect(builder.run()).toBe(builder.run())
  })
})

describe('dom variant "all"', () => {
  it('returns all matches', () => {
    document.body.innerHTML = '<div class="c">1</div><div class="c">2</div>'
    expect(dom('all', '.c').run()).toHaveLength(2)
  })

  it('accepts an HTMLElement source directly', () => {
    const el = document.createElement('div')
    expect(dom('all', el).run()).toEqual([el])
  })

  it('rejects templateFirstChildClass', () => {
    expect(() => new DomBuilder('all', '.c', HTMLDivElement)).toThrow(/templateFirstChildClass/)
  })
})

describe('dom mutations', () => {
  it('onSource runs on each target', () => {
    document.body.innerHTML = '<div id="a"></div>'
    dom('one', '#a').onSource(el => el.dataset.x = '1').run()
    expect(document.getElementById('a')!.dataset.x).toBe('1')
  })

  it('on() mutates a single descendant', () => {
    document.body.innerHTML = '<div id="a"><span class="x">A</span></div>'
    dom('one', '#a').on('.x', el => el.textContent = 'B').run()
    expect(document.querySelector('.x')!.textContent).toBe('B')
  })

  it('on() throws when selector has no match', () => {
    document.body.innerHTML = '<div id="a"></div>'
    expect(() => dom('one', '#a').on('.missing', () => { }).run()).toThrow(/Not found/)
  })

  it('onAll() mutates every descendant', () => {
    document.body.innerHTML = '<div id="a"><span class="x">A</span><span class="x">B</span></div>'
    dom('one', '#a').onAll('.x', el => el.textContent = 'Z').run()
    const all = Array.from(document.querySelectorAll('.x'))
    expect(all.every(el => el.textContent === 'Z')).toBe(true)
  })

  it('onAll() throws when selector has no matches', () => {
    document.body.innerHTML = '<div id="a"></div>'
    expect(() => dom('one', '#a').onAll('.missing', () => { }).run()).toThrow(/Not found/)
  })

  it('on() rejects an HTMLElement selector', () => {
    document.body.innerHTML = '<div id="a"></div>'
    const el = document.createElement('div')
    expect(() => dom('one', '#a').on(el as never, () => { })).toThrow(/Cannot derive/)
  })
})

describe('dom clone positions', () => {
  function setup() {
    document.body.innerHTML = `
      <div id="parent"><span id="existing"></span></div>
      <div id="tpl"><span class="new">x</span></div>
      <div id="ref"></div>
    `
    return {
      parent: document.getElementById('parent')!,
      tpl: document.getElementById('tpl')!,
      ref: document.getElementById('ref')!,
    }
  }

  it('append() inserts at the end of parent', () => {
    const { parent, tpl } = setup()
    dom('one', tpl).clone('append', parent).run()
    expect(parent.lastElementChild!.id).toBe('tpl')
  })

  it('prepend() inserts at the start of parent', () => {
    const { parent, tpl } = setup()
    dom('one', tpl).clone('prepend', parent).run()
    expect(parent.firstElementChild!.id).toBe('tpl')
  })

  it('before() inserts before parent', () => {
    const { ref, tpl } = setup()
    dom('one', tpl).clone('before', ref).run()
    expect(ref.previousElementSibling!.id).toBe('tpl')
  })

  it('after() inserts after parent', () => {
    const { ref, tpl } = setup()
    dom('one', tpl).clone('after', ref).run()
    expect(ref.nextElementSibling!.id).toBe('tpl')
  })

  it('before() is a no-op when parent is unattached', () => {
    const orphan = document.createElement('div')
    const tpl = document.createElement('div')
    tpl.innerHTML = '<span></span>'
    expect(() => dom('one', tpl).clone('before', orphan).run()).not.toThrow()
  })

  it('after() is a no-op when parent is unattached', () => {
    const orphan = document.createElement('div')
    const tpl = document.createElement('div')
    tpl.innerHTML = '<span></span>'
    expect(() => dom('one', tpl).clone('after', orphan).run()).not.toThrow()
  })
})

describe('dom template mode', () => {
  it('clones the template first child and applies ops', () => {
    document.body.innerHTML = `
    <template id="tpl"><div class="wrapper"><span class="inner"></span></div></template>
    <div id="parent"></div>
  `
    const parent = document.getElementById('parent')!
    const result = dom('one', '#tpl', HTMLDivElement)
      .on('.inner', el => el.textContent = 'hi')
      .clone('append', parent)
      .run()

    expect(result.className).toBe('wrapper')
    expect(result.querySelector('.inner')!.textContent).toBe('hi')
    expect(parent.querySelector('.inner')!.textContent).toBe('hi')

    // Template content was not mutated
    const tpl = document.getElementById('tpl') as HTMLTemplateElement
    expect(tpl.content.querySelector('.inner')!.textContent).toBe('')
  })

  it('auto-clones in template mode without .clone()', () => {
    document.body.innerHTML = '<template id="tpl"><div class="inner"></div></template>'
    const result = dom('one', '#tpl', HTMLDivElement).run()
    expect(result.className).toBe('inner')
    expect(result.parentElement).toBe(null)
  })

  it('throws when the template first child is the wrong type', () => {
    document.body.innerHTML = '<template id="tpl"><span></span></template>'
    expect(() => dom('one', '#tpl', HTMLDivElement).run()).toThrow(/Expected/)
  })

  it('onSource() mutates the resolved template first child directly', () => {
    document.body.innerHTML = '<template id="tpl"><div class="inner"></div></template>'
    const result = dom('one', '#tpl', HTMLDivElement)
      .onSource(el => el.textContent = 'hi')
      .run()

    expect(result.className).toBe('inner')
    expect(result.textContent).toBe('hi')
  })
})

describe('dom source adaptation', () => {
  it('accepts an object with a query function', () => {
    document.body.innerHTML = '<div id="a"></div>'
    const source = { query: () => '#a' }
    expect(dom('one', source as never).run().id).toBe('a')
  })

  it('accepts an object with a query string', () => {
    document.body.innerHTML = '<div id="a"></div>'
    const source = { query: '#a' }
    expect(dom('one', source as never).run().id).toBe('a')
  })
})
