// Portions of this file are derived from jstransformer-nunjucks
// https://www.npmjs.com/package/jstransformer-nunjucks
// Copyright (c) 2015 JSTransformers Team
// Licensed under the MIT License.
//
// Modifications Copyright (c) 2026 GOV.UK Design System

'use strict'

const path = require('node:path')

const nunjucks = require('nunjucks')

let cachedNunjucksEnvironment

function nunjucksEnvironment(options) {
  // Find the path for which the environment will be created.
  const envpath =
    options.root ||
    options.path ||
    (options.filename ? path.dirname(options.filename) : undefined)
  const { loaders } = options
  if (cachedNunjucksEnvironment) {
    return { env: cachedNunjucksEnvironment, cached: true }
  }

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

  cachedNunjucksEnvironment = environment

  return { env: environment, cached: false }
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
    cachedNunjucksEnvironment = undefined
  },
  compile(source, options) {
    // Prepare the options.
    options = { watch: false, ...options }

    const { env, cached } = nunjucksEnvironment(options)

    if (!cached) {
      // Normalize/ resolve options & add them to nunjucks env
      withOption(options.filters, ([name, filter]) =>
        env.addFilter(name, filter)
      )
      withOption(options.extensions, ([name, extension]) =>
        env.addExtension(name, extension)
      )
      for (const [name, global] of Object.entries(options.globals || {})) {
        env.addGlobal(name, global)
      }

      for (const [name, tag] of Object.entries(options.tags || {})) {
        env.addExtension(name, tag)
      }
    }

    // Compile the template.
    const template = nunjucks.compile(
      source,
      env,
      options.filename || undefined,
      true
    )

    // Bind the render function as the returning function.
    return template.render.bind(template)
  }
}

module.exports = transformer
