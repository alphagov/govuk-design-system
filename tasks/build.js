const metalsmith = require('../lib/metalsmith') // Configured static site generator

// build to destination directory
metalsmith.build((error, files) => {
  if (error) {
    throw error
  }
})
