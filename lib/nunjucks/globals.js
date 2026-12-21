const { readdirSync, readFileSync } = require('node:fs')
const { join } = require('node:path')
const { env } = require('node:process')

const matter = require('gray-matter')
const beautify = require('js-beautify')
const nunjucks = require('nunjucks')
const slash = require('slash')

const { paths, navigation } = require('../../config')
const { getChangelog } = require('../get-changelog/index.js')
const getMacroOptions = require('../get-macro-options/index.js')

const { isActive } = require('./filters.js')

nunjucks.configure(join(paths.views, 'layouts'))

/**
 * This helper function takes a path of a *.md.njk file and
 * returns the Nunjucks syntax inside that file without markdown data and imports
 *
 * @param {string} path - Path to Nunjucks file
 * @returns {string} Nunjucks code for the file
 */
exports.getNunjucksCode = function (path) {
  const { content } = matter(readFileSync(path, 'utf-8'))

  // Omit any `{% extends "foo.njk" %}` nunjucks code, because we extend
  // templates that only exist within the Design System – it's not useful to
  // include this in the code we expect others to copy.
  return content.replace(/\{%\s*extends\s*\S*\s*%\}\s+/v, '')
}

/**
 * This helper function takes a path of a *.md.njk file and
 * returns the frontmatter as an object
 *
 * @param {string} path - Path to Nunjucks file
 * @returns {{ [key: string]: unknown }} Frontmatter object
 */
exports.getFrontmatter = function (path) {
  return matter(readFileSync(path, 'utf-8')).data
}

/**
 * Get 'fingerprinted' version of a given asset file
 *
 * @param {string} filepath - URL path to asset
 * @returns {string} URL path to asset with added hash fingerprint
 */
exports.getFingerprint = function (filepath) {
  let file = filepath.replace(/^\/+/v, '')

  // Grab fingerprint array from the template context
  const fingerprints = this.lookup('fingerprints') ?? {}
  const canonical = this.lookup('canonical')

  // If that fails, and we know the path of the current file, look for a
  // fingerprinted asset relative to the current file (e.g. `../foo.css`)
  if (
    !Object.hasOwn(fingerprints, file) &&
    !filepath.startsWith('/') &&
    canonical
  ) {
    const { pathname } = new URL(canonical)

    // Resolve `../` but remove leading slash
    file = join(pathname, file).replace(/^\/+/v, '')
  }

  // Skip fingerprints in development for Browsersync inject (without reload)
  if (env.NODE_ENV === 'development') {
    return `/${slash(file)}`
  }

  // The thrown error will stop the build, but not provide any useful output,
  // so we have to console.log as well.
  if (!Object.hasOwn(fingerprints, file)) {
    console.log(`Could not find fingerprint for file ${file}`)
    throw new Error(`Could not find fingerprint for file ${file}`)
  }

  // Look for a fingerprinted asset at this path relative to the site root
  return `/${slash(fingerprints[file].path)}`
}

/**
 * This helper function takes a path of a *.md.njk file and
 * returns the HTML rendered by Nunjucks without markdown data
 *
 * @param {string} path - Path to Nunjucks file
 * @returns {string} HTML rendered by the file
 */
exports.getHTMLCode = function (path) {
  const { content } = matter(readFileSync(path, 'utf-8'))

  let html = ''
  try {
    html = nunjucks.renderString(content).trim()
  } catch (error) {
    console.log(`Could not get HTML code from ${path}`)
    console.error(error)
  }

  const options = beautify.html.defaultOptions()

  return beautify.html(html, {
    indent_size: 2,
    // Ensure nested labels in headings are indented properly
    inline: options.inline.filter((tag) => !['label'].includes(tag)),
    // Remove blank lines
    max_preserve_newlines: 0,
    // Ensure attribute wrapping in header SVG is preserved
    wrap_attributes: 'preserve'
  })
}

/**
 * This helper function traverses the navigation object to find an item with a
 * given `url`, and returns the ancestors of that item.
 *
 * NOTE: This is used to assemble breadcrumb navigation, so outputs the result
 * with keys and values used by that component. These differ from those used
 * internally.
 *
 * @param {string} targetUrl - The URL to look for, without leading `/`
 * @returns {AncestorPage[]} Array of ancestor pages to this one
 */
exports.getAncestorPages = function (targetUrl) {
  // Get navigation object from the template context
  const navigationContext = this.lookup('navigation') ?? []

  // Create a stack to store our levels of hierarchy in.
  // The homepage doesn't appear in the `navigation` object,
  // so it needs adding manually
  const ancestors = [{ text: 'Home', href: '/' }]

  // Create a recursive function we can use to navigate the nested objects
  const traverse = function (navItemArray) {
    // Using a for instead of a forEach so that we can break the loop once done.
    for (const navItem of navItemArray) {
      // If the target URL and item URL match, it's the current page. It doesn't
      // get added to the stack, but it implies that we've reached our target
      // so there's no reason to continue searching.
      if (targetUrl === navItem.url) {
        break
      }

      // If the target URL *begins* with the current item URL, it's an ancestor
      // of the target page. Add it to the stack and start looking through it's
      // child items.
      if (navItem.items && isActive(navItem, targetUrl)) {
        ancestors.push({ text: navItem.label, href: `/${navItem.url}/` })
        traverse(navItem.items)
      }

      // If a navItem doesn't have any child pages, meaning the loop would end,
      // but does have at least one of the possible subpages and the target url
      // is both active and is a subpage itself, manually add the current nav
      // item to ancestors and break the loop.
      // We do this outside the traverse function's recursion because subpages
      // are distinct from the navigation 'item' tree and therefore won't show
      // up when traversing navigation.

      if (
        navItem.subpages &&
        isActive(navItem, targetUrl) &&
        navItem.subpages.find((subpage) => targetUrl.endsWith(subpage.url))
      ) {
        ancestors.push({ text: navItem.label, href: `/${navItem.url}/` })
        break
      }
    }
  }

  // Call the recursive function
  traverse(navigationContext)

  return ancestors
}

/**
 * Get all pages in a section of the website as a flat array
 *
 * @param {string} sectionName - Name of top-level website section. Must be one
 *   of the sections specified in the navigation config.
 * @returns {[string]} Array of names of pages in a given section
 */
exports.getAllPagesInSection = function (sectionName) {
  if (!navigation.sections.find((section) => section.url === sectionName)) {
    throw new Error(
      `'${sectionName}' is not one of the specified top-level sections in the navigation config.`
    )
  }

  return readdirSync(`./src/${sectionName}`)
}

exports.getMacroOptions = getMacroOptions
exports.getChangelog = getChangelog

/**
 * @typedef {object} AncestorPage
 * @property {string} href - The URL of the ancestor page
 * @property {string} text - The title of the ancestor page
 */

/**
 * Helper function that returns true if the current page is the homepage, useful
 * for outputting things conditionally.
 *
 * @returns {boolean} If this is the homepage or not
 */

exports.isHomepage = function () {
  const permalink = this.lookup('permalink')

  // The homepage always has an empty string as a permalink
  return typeof permalink === 'string' && permalink === ''
}

/**
 * Helper function which looks for the SubpageItem object in the navigation
 * config based on the current page. Used for conditional rendering of things
 * in shared templates.
 *
 * @returns {SubpageItem|boolean} - The found subpage config, false if nothing found
 */
exports.getCurrentSubpage = function () {
  const permalink = this.lookup('permalink')
  // Look for subpages based on the end of the permalink
  const currentSubpage = navigation.subpages.find(
    (subpage) => subpage.url === permalink.split('/').at(-1)
  )

  return currentSubpage || false
}

/**
 * Get the slug of the current page, without any parent sections.
 *
 * Useful for instances where the title of a page is different from the page URL,
 * meaning that the slugify filter won't return what you're looking for
 * eg: `components/footer` and 'GOV.UK Footer'
 *
 * @param {number} [ancestor] - How far back through the URL directory to go.
 *   Defaults to 1, meaning that the function will return the last directory in
 *   the URL.
 * @returns {string} - The slug of the current page
 */
exports.getDirnameFromUrl = function (ancestor = 1) {
  const permalink = this.lookup('permalink')

  return (
    permalink &&
    permalink
      .split('/') // Split the path into directories
      .filter(Boolean) // Remove empty directories from trailing forwards slashes
      .at(-ancestor)
  ) // Get the last path part
}
