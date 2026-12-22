const { Buffer } = require('node:buffer')

const metalsmith = require('metalsmith')
const sass = require('sass')

const stylesheets = require('./stylesheets')

describe('stylesheets in watch mode', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('reuses CSS and source maps until a stylesheet or partial changes', async () => {
    const compile = jest.spyOn(sass, 'compileString')
    const builder = metalsmith(__dirname)
      .watch(true)
      .use(stylesheets({ sourceMap: true }, { map: { inline: false } }))
    const build = (partial, colour) =>
      builder.run({
        '_partial.scss': { contents: Buffer.from(partial) },
        'main.scss': { contents: Buffer.from(`p { color: ${colour}; }`) }
      })

    const first = await build('', 'red')
    const next = await build('', 'red')
    expect(compile).toHaveBeenCalledTimes(1)
    expect(Object.keys(next).toSorted()).toEqual(['main.css', 'main.css.map'])
    expect(next).toEqual(first)

    await build('$size: 1rem;', 'red')
    expect(compile).toHaveBeenCalledTimes(2)
    const changed = await build('$size: 1rem;', 'blue')
    expect(changed['main.css'].contents.toString()).toContain('blue')

    const removed = await builder.run({})
    expect(removed).toEqual({})
  })
})
