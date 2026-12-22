const markdown = require('@metalsmith/markdown')
const { getHeadingList } = require('marked-gfm-heading-id')

const { DesignSystemMarked } = require('./../marked/index.js') // Markdown renderer
const { slugify } = require('./../nunjucks/filters')

const marked = new DesignSystemMarked()

/**
 * Metalsmith markdown plugin
 *
 * Renders markdown and extracts headings from markdown
 * and assigns to 'headings' variable of each file.
 *
 * @returns {import('metalsmith').Plugin} Metalsmith plugin
 */
function renderMarkdownPlugin() {
  let cache = new Map()

  return (files, metalsmith, done) => {
    const previous = cache
    cache = new Map()

    markdown({
      render(source, options, { path }) {
        // Compare the rendered Nunjucks source, not just the file on disk.
        let result = previous.get(path)
        if (result?.source !== source) {
          const html = marked.parse(source)
          result = { source, html, headings: getHeadingList() }
        }

        if (metalsmith.watch()) {
          cache.set(path, result)
        }

        // Frontmatter can change independently of the Markdown.
        const { headings = [] } = files[path]
        const overrides = Object.fromEntries(
          headings.map((heading) => [slugify(heading.text), heading])
        )

        files[path].headings = result.headings.map(({ text, id, level }) => ({
          depth: level,
          text,
          url: id,
          ignoreInPageNav: false,
          ignoreInSearch: false,
          ...overrides[id]
        }))
        return result.html
      }
    })(files, metalsmith, done)
  }
}

module.exports = renderMarkdownPlugin
