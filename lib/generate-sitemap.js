const { streamToPromise, SitemapStream } = require('sitemap')

// Only include keys that have values
const removeEmptyKeys = (object) => {
  const newObject = {}
  Object.keys(object).forEach((property) => {
    if (object[property] !== '') {
      newObject[property] = object[property]
    }
  })
  return newObject
}

/**
 * Plugin to generate a sitemap
 *
 * See Sitemaps XML format for more information
 * {@link https://www.sitemaps.org/protocol.html}
 *
 * @param {object} options - Sitemap options
 * @param {string} options.hostname - Parent URL for each entry
 * @param {'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly'} [options.changefreq] - Default change frequency for each entry
 * @param {string} [options.lastmod] - Default last modified date in ISO format
 * @param {string} [options.priority] - Default priority for each entry between 0-1
 * @param {string} [options.filename] - Sitemap filename, e.g. sitemap.xml
 * @param {string | string[]} [options.pattern] - Minimatch pattern
 * @returns {import('metalsmith').Plugin} Metalsmith plugin
 */
const plugin = (options) => {
  if (!options.hostname) {
    throw new Error('"hostname" is required')
  }

  // Sitemap.js options
  const { hostname } = options
  const { changefreq } = options
  const { lastmod } = options
  const { priority } = options

  // Additional options
  const filename = options.filename || 'sitemap.xml'
  const pattern = options.pattern || '**/*.html'

  return async function (files, metalsmith, done) {
    const { default: match } = await import('micromatch')

    const sitemap = new SitemapStream({
      hostname,
      xmlns: {
        image: false,
        news: false,
        video: false,

        // Turn on HTML namespace
        // https://www.w3.org/1999/xhtml/
        xhtml: true
      }
    })

    // Checks whether files should be processed
    const checkPattern = (file, frontmatter) => {
      // Only include files that match the pattern
      if (!match(file, pattern)[0]) {
        return false
      }

      // Exclude examples from the sitemap
      if (
        frontmatter.layout &&
        frontmatter.layout.startsWith('layout-example')
      ) {
        return false
      }

      // Ignore files if set to true
      if (frontmatter.ignoreInSitemap) {
        return false
      }

      return true
    }

    Object.keys(files)
      .toSorted()
      .forEach((file) => {
        // Get the current file's frontmatter
        const frontmatter = files[file]

        // Only process files that pass the check
        if (!checkPattern(file, frontmatter)) {
          return
        }

        const sitemapEntry = {
          url: frontmatter.canonical,
          changefreq: frontmatter.changefreq || changefreq,
          lastmod: frontmatter.lastmod || lastmod,
          priority: frontmatter.priority || priority
        }

        // Add the files to the sitemap and remove empty keys
        sitemap.write(removeEmptyKeys(sitemapEntry))
      })

    sitemap.end()

    // Add Metalsmith file
    files[filename] = {
      contents: await streamToPromise(sitemap)
    }

    done()
  }
}

module.exports = plugin
