import process from 'node:process'
import { getCACertificates, setDefaultCACertificates } from 'node:tls'
import { styleText } from 'node:util'

import { LinkChecker, LinkState } from 'linkinator'

// Trust local certificates as well as Node defaults when running locally.
if (!process.env.CI && process.env.NODE_ENV !== 'production') {
  setDefaultCACertificates([
    ...getCACertificates('default'),
    ...getCACertificates('system')
  ])
}

const checker = new LinkChecker()

checker.on('redirect', ({ url, targetUrl }) => {
  const targetHost = targetUrl && URL.parse(targetUrl, url)?.hostname
  const label =
    targetHost && targetHost !== new URL(url).hostname
      ? styleText(['bold', 'magenta'], '[CROSS-DOMAIN REDIRECT]')
      : styleText('yellow', '[REDIRECT]')
  const target = targetUrl ? ` -> ${styleText('cyan', targetUrl)}` : ''
  console.warn(label, url + target)
})

const { links, passed } = await checker.check({
  path: 'build',
  recurse: true,
  redirects: 'warn',
  checkFragments: true,
  linksToSkip: [
    String.raw`^https?://([\w-]+\.)*github\.com[:/]`,
    String.raw`^https?://ukgovernmentdigital\.slack\.com[:/]`,
    String.raw`^https?://([\w-]+\.)*example\.com[:/]`
  ]
})

for (const { url, status, state } of links) {
  if (state !== LinkState.BROKEN) {
    continue
  }

  const label =
    status && status >= 200 && status < 300 && url.includes('#')
      ? 'BROKEN FRAGMENT'
      : status || 'No response'
  console.error(styleText('red', `[${label}]`), url)
}

if (!passed) {
  process.exitCode = 1
}
