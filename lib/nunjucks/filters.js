const { markedSmartypants } = require('marked-smartypants')
const filters = require('nunjucks/src/filters')
const slug = require('slug')

const { DesignSystemMarked } = require('../marked')

// Marked extension for "smart" typographic punctuation
const smartypants = markedSmartypants()

/**
 * Format strings into kebab case but also
 * handles `errorMessage` → `error-message`
 *
 * @param {string} string - String to format
 * @returns {string} Kebab case string
 */
exports.kebabCase = function (string) {
  return string
    .replaceAll(/\W+/gv, '-')
    .replaceAll(/\B([A-Z])(?=[a-z])/gv, '-$1')
    .replaceAll(/\B([0-9a-z])([A-Z])/gv, '$1-$2')
    .toLowerCase()
}

/**
 * Format strings into URL friendly "slug"
 *
 * @param {string} string - String to format
 * @returns {string} URL friendly "slug"
 */
exports.slugify = function (string) {
  return slug(string, { lower: true })
}

/**
 * Format strings with "smart" typographic punctuation
 *
 * @param {string} string - String to format
 * @returns {string} Formatted string
 */
exports.smartypants = function (string) {
  return filters.safe(smartypants.hooks.postprocess(string))
}

/**
 * Returns whether the given navigation item is active
 * for the given permalink
 *
 * @param {{url: string}} navigationItem - The navigation item
 * @param {string} permalink - The permalink of the page being rendered
 * @returns {boolean} `true` if the navigationItem is the `active` page, false otherwise
 */
exports.isActive = function (navigationItem, permalink) {
  return (
    permalink === navigationItem.url ||
    permalink.startsWith(`${navigationItem.url}/`)
  )
}

/**
 * Returns if a page's subpage frontmatter contains a specific subpage
 *
 * @param {[label: string, url: string]} subpages - subpages array from page frontmatter
 * @param {string} searchLabel - subpage label to search for
 * @returns {boolean} `true` if the give searchLabel returns a subpage, false otherwise
 */
exports.hasSubpage = function (subpages, searchLabel) {
  return Boolean(subpages.find((subpage) => subpage.url === searchLabel))
}

const marked = new DesignSystemMarked()

/**
 * Render a markdown string to HTML
 *
 * @param {string} string - The string of markdown to render
 * @returns {string} - The HTML of the rendered markdown
 */
exports.markdown = function (string) {
  return marked.parse(string)
}

const changelogDate = new Intl.DateTimeFormat('en-gb', {
  month: 'short',
  year: 'numeric'
})

/**
 * Format a date to a short prosaic format (e.g. Feb 2026)
 * for display in changelog tables, where space is limited.
 *
 * @param {string} isoDate - The date in ISO 8601 format (YYYY-MM-DD)
 * @returns {string} - The date in MMM YYYY format
 */
exports.formatChangelogDate = function (isoDate) {
  return changelogDate.format(Date.parse(isoDate))
}
