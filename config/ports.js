const { env } = require('node:process')

/**
 * Ports
 */
module.exports = {
  preview: env.PORT ? Math.trunc(Number(env.PORT)) : 3000
}
