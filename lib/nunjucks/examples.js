const { normalize } = require('node:path')

const examples = new Map()

// Keep the original source before in-place rendering replaces each file's contents.
function collectExamples(files) {
  examples.clear()
  for (const [path, file] of Object.entries(files)) {
    if (path.endsWith('.njk')) {
      examples.set(path, { title: file.title, contents: file.contents })
    }
  }
}

function getExample(path) {
  const example = examples.get(normalize(path))
  if (!example) {
    throw new Error(`Example not found: ${path}`)
  }

  return { title: example.title, content: example.contents.toString() }
}

module.exports = { collectExamples, getExample }
