const hljs = require('highlight.js')

// Highlight Nunjucks
hljs.registerLanguage('njk', require('./highlight-nunjucks'))

/* eslint-disable unicorn/prefer-default-parameters --
 * `highlight` is used as a marked plugin for code highlighting in code blocks.
 * This means that `language` is always set. If it's not specified in the
 * markdown then its set as '', which wouldn't trigger a default parameter but
 * will fail since '' isn't a recognised language. Therefore there's no point
 * in setting a default parameter for `language`, since its always set. Instead
 * we maintain the 'plaintext' guard if an empty string is passed to it.
 **/

/**
 * Format code with syntax highlighting
 *
 * @param {string} code - Code in plain text
 * @param {string} [language] - Code programming language
 * @returns {string} Code with syntax highlighting
 */
function highlight(code, language) {
  return hljs.highlight(code.trim(), { language: language || 'plaintext' })
    .value
}

/* eslint-enable unicorn/prefer-default-parameters */

module.exports = highlight
