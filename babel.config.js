/**
 * Babel config
 *
 * @type {import('@babel/core').ConfigFunction}
 */
module.exports = function (api) {
  const isBrowser = !api.env('test')

  const presets = [
    [
      '@babel/preset-env',
      {
        browserslistEnv: isBrowser ? 'javascripts' : 'node',
        // Apply bug fixes to avoid transforms
        bugfixes: true,

        // Apply smaller "loose" transforms for browsers
        loose: isBrowser,

        // Skip ES module transforms for browsers
        modules: isBrowser ? false : 'auto'
      }
    ]
  ]

  return {
    presets
  }
}
