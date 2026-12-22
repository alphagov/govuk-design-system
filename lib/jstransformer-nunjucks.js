// Portions of this file are derived from jstransformer-nunjucks
// https://www.npmjs.com/package/jstransformer-nunjucks
// Copyright (c) 2015 JSTransformers Team
// Licensed under the MIT License.
//
// Modifications Copyright (c) 2026 GOV.UK Design System

'use strict'

const path = require('node:path')

const nunjucks = require('nunjucks')

let cachedNunjucksEnvironment = null

function nunjucksEnvironment(options) {
  if (cachedNunjucksEnvironment) {
    return cachedNunjucksEnvironment
  }

  options = { watch: false, ...options }

  // Find the path for which the environment will be created.
  const envpath =
    options.root ||
    options.path ||
    (options.filename ? path.dirname(options.filename) : null)
  const { loaders } = options

  let environment
  if (loaders !== undefined) {
    // Loaders are assumed to come configured with their own baseUrl set, so envpath is ignored here
    environment = new nunjucks.Environment(loaders, options)
    if (options.express) {
      environment.express(options.express)
    }
  } else if (envpath) {
    environment = nunjucks.configure(envpath, options)
  } else {
    environment = nunjucks.configure(options)
  }

  withOption(options.filters, ([name, filter]) =>
    environment.addFilter(name, filter)
  )
  withOption(options.extensions, ([name, extension]) =>
    environment.addExtension(name, extension)
  )
  for (const [name, global] of Object.entries(options.globals || {})) {
    environment.addGlobal(name, global)
  }

  for (const [name, tag] of Object.entries(options.tags || {})) {
    environment.addExtension(name, tag)
  }

  cachedNunjucksEnvironment = environment
  return environment
}

function withOption(objectOption, callback) {
  const all = objectOption
    ? Object.entries(objectOption).map(([name, value]) => {
        // The else clause is only valid for functions but older releases passed all but string
        const resolved = typeof value === 'string' ? require(value) : value
        return [name, resolved]
      })
    : []
  for (const option of all) {
    callback(option)
  }
}

const transformer = {
  name: 'nunjucks',
  inputFormats: ['njk', 'nunjucks'],
  outputFormat: 'html',
  resetCache() {
    cachedNunjucksEnvironment = null
  },
  // Let Nunjucks load and cache each layout rather than compiling it per page.
  async renderFileAsync(filename, options, locals) {
    return nunjucksEnvironment(options).render(filename, locals)
  },
  compile(source, options) {
    // Compile the template.
    const template = nunjucks.compile(
      source,
      nunjucksEnvironment(options),
      options?.filename || null,
      true
    )

    // Bind the render function as the returning function.
    return template.render.bind(template)
  }
}

module.exports = transformer
