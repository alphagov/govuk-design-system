const { globSync, statSync } = require('node:fs')
const { dirname, join } = require('node:path')
const { isDeepStrictEqual } = require('node:util')

const postcss = require('@metalsmith/postcss')
const sass = require('@metalsmith/sass')

// Metalsmith watches GOV.UK Frontend too, but only passes us files from src.
function frontendStyles() {
  const cwd = dirname(require.resolve('govuk-frontend/package.json'))
  const paths = globSync('{package.json,**/*.{scss,sass,css}}', { cwd })
  return Object.fromEntries(
    paths.map((path) => [path, statSync(join(cwd, path)).ctimeMs])
  )
}

function stylesheets(sassOptions, postcssOptions) {
  const prefix = postcss(postcssOptions)
  let cache

  return async (files, metalsmith) => {
    // Create a fresh Sass plugin so it forgets deleted entrypoints.
    const compile = () => metalsmith.run(files, [sass(sassOptions), prefix])
    if (!metalsmith.watch()) {
      return compile()
    }

    const paths = metalsmith.match('**/*.{scss,sass,css,css.map}')
    const inputs = Object.fromEntries(
      paths.map((path) => [path, files[path].contents])
    )
    const frontend = frontendStyles()

    if (
      isDeepStrictEqual(cache?.inputs, inputs) &&
      isDeepStrictEqual(cache.frontend, frontend)
    ) {
      for (const path of paths) {
        delete files[path]
      }

      Object.assign(files, cache.outputs)
      return
    }

    await compile()
    const outputs = Object.fromEntries(
      metalsmith.match('**/*.css?(.map)').map((path) => [path, files[path]])
    )
    cache = { inputs, frontend, outputs }
  }
}

module.exports = stylesheets
