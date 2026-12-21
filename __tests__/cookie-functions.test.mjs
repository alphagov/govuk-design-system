/**
 * @jest-environment jsdom
 */

/* eslint-disable unicorn/no-document-cookie, unicorn/no-global-object-property-assignment --
 * We can't support the cookie store API for client js as it doesn't fall within
 * our browser support. Since the cookie functions js uses `document.cookie`
 * and cookie strings, maintain that usage in tests for accurate coverage.
 *
 * A lot of our analytics have systems deeply tied to setting attributes on
 * `window`. This needs deeper thought to consider how we untangle that in our
 * analytics.
 **/

import * as Analytics from '../src/javascripts/components/analytics.mjs'
import * as CookieHelpers from '../src/javascripts/components/cookie-functions.mjs'

jest.mock('../src/javascripts/components/analytics')

describe('Cookie settings', () => {
  beforeEach(() => {
    globalThis.GDS_CONSENT_COOKIE_VERSION = 2
  })

  afterEach(() => {
    // Delete test cookies
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=', 1)[0]
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;domain=${location.hostname};path=/`
    }
  })

  describe('Reading a cookie', () => {
    beforeEach(() => {
      // Allow setting _ga cookie
      CookieHelpers.setConsentCookie({ analytics: true })
    })

    it('returns undefined if no cookie present', async () => {
      expect(CookieHelpers.getCookie('_ga')).toEqual(undefined)
    })

    it('returns cookie if present', async () => {
      CookieHelpers.setCookie('_ga', 'foo')
      expect(CookieHelpers.getCookie('_ga')).toEqual('foo')
    })
  })

  describe('Setting a cookie', () => {
    afterEach(() => {
      // Delete test cookies
      document.cookie = 'myCookie=;expires=Thu, 01 Jan 1970 00:00:00 UTC'
      document.cookie =
        'design_system_cookies_policy=;expires=Thu, 01 Jan 1970 00:00:00 UTC'
    })

    it('doesnt set a cookie with a value if not a recognised name', async () => {
      CookieHelpers.setCookie('myCookie', 'myValue')

      expect(document.cookie).toEqual('')
    })

    it('allows deletion of any cookie even if not recognised', async () => {
      document.cookie = 'myCookie=hello; path=/'
      document.cookie = 'otherCookie=world; path=/'

      CookieHelpers.deleteCookie('otherCookie')

      expect(document.cookie).toEqual('myCookie=hello')
    })

    it('sets allowed cookie with no options', async () => {
      CookieHelpers.setCookie(
        'design_system_cookies_policy',
        '{"analytics":false}'
      )

      expect(document.cookie).toEqual(
        'design_system_cookies_policy={"analytics":false}'
      )
    })

    it('sets allowed cookie with options', async () => {
      CookieHelpers.setCookie(
        'design_system_cookies_policy',
        '{"analytics":false}',
        { days: 100 }
      )

      // Annoyingly JS can't retrieve expiry date directly from document.cookie, this is all we can assert
      expect(document.cookie).toEqual(
        'design_system_cookies_policy={"analytics":false}'
      )
    })
  })

  describe('getConsentCookie', () => {
    afterEach(() => {
      // Delete consent cookie
      document.cookie =
        'design_system_cookies_policy=;expires=Thu, 01 Jan 1970 00:00:00 UTC'
    })

    it('returns undefined if consent cookie not present', async () => {
      expect(CookieHelpers.getConsentCookie()).toEqual(undefined)
    })

    it('returns consent cookie object if present', async () => {
      document.cookie =
        'design_system_cookies_policy={"analytics":false,"version":1}'

      expect(CookieHelpers.getConsentCookie()).toEqual({
        analytics: false,
        version: 1
      })
    })
  })

  describe('setConsentCookie', () => {
    beforeEach(() => {
      // Clear all instances and calls to constructor and all methods:
      Analytics.loadAnalytics.mockClear()
    })

    afterEach(() => {
      // Delete consent cookie
      document.cookie =
        'design_system_cookies_policy=;expires=Thu, 01 Jan 1970 00:00:00 UTC'
    })

    describe('to false', () => {
      it('changes existing cookie value to false', async () => {
        document.cookie = 'design_system_cookies_policy={"analytics":true};'

        CookieHelpers.setConsentCookie({ analytics: false })

        expect(document.cookie).toEqual(
          'design_system_cookies_policy={"analytics":false,"version":2}'
        )
      })

      it('does not load the analytics script', async () => {
        CookieHelpers.setConsentCookie({ analytics: false })

        expect(Analytics.loadAnalytics).toHaveBeenCalledTimes(0)
      })

      it('deletes existing analytics cookies', async () => {
        document.cookie = '_ga=test;_ga_govuk_shared=test'

        CookieHelpers.setConsentCookie({ analytics: false })

        expect(document.cookie).toEqual(
          'design_system_cookies_policy={"analytics":false,"version":2}'
        )
        // Make sure those analytics cookies are definitely gone
        expect(CookieHelpers.getCookie('_ga')).toEqual(undefined)
        expect(CookieHelpers.getCookie('_ga_govuk_shared')).toEqual(undefined)
      })
    })

    describe('to true', () => {
      it('sets existing cookie policy cookie to true', async () => {
        document.cookie = 'design_system_cookies_policy={"analytics":false};'

        CookieHelpers.setConsentCookie({ analytics: true })

        expect(document.cookie).toEqual(
          'design_system_cookies_policy={"analytics":true,"version":2}'
        )
      })

      it('loads analytics script if consenting to analytics cookies', async () => {
        CookieHelpers.setConsentCookie({ analytics: true })

        expect(Analytics.loadAnalytics).toHaveBeenCalledTimes(1)
      })
    })

    describe('default', () => {
      it('sets consent cookie to default if no options are provided', async () => {
        CookieHelpers.setConsentCookie()

        expect(document.cookie).toEqual(
          'design_system_cookies_policy={"analytics":null,"version":2}'
        )
      })
    })
  })

  describe('resetCookies', () => {
    it('deletes cookies the user has not consented to', async () => {
      document.cookie = '_ga=test'
      document.cookie =
        'design_system_cookies_policy={"analytics":false,"version":2}'

      CookieHelpers.resetCookies()

      expect(document.cookie).toEqual(
        'design_system_cookies_policy={"analytics":false,"version":2}'
      )
    })

    it('deletes cookies if the consent cookie is not present', async () => {
      document.cookie = '_ga=test'

      CookieHelpers.resetCookies()

      expect(document.cookie).toEqual('')
    })

    it('loads analytics script if user consented to analytics', async () => {
      document.cookie =
        'design_system_cookies_policy={"analytics":true,"version":1}'

      CookieHelpers.resetCookies()

      expect(Analytics.loadAnalytics).toHaveBeenCalledTimes(1)
    })

    it('disables analytics by setting a window property', async () => {
      document.cookie = '_ga=test'

      CookieHelpers.resetCookies()

      expect(window['ga-disable-G-8F2EMQL51V']).toEqual(true)
      expect(window['ga-disable-G-GHT8W0QGD9']).toEqual(true)
    })

    it('re-enables analytics by setting a window property', async () => {
      document.cookie =
        'design_system_cookies_policy={"analytics":true,"version":1}'

      CookieHelpers.resetCookies()

      expect(window['ga-disable-G-8F2EMQL51V']).toEqual(false)
      expect(window['ga-disable-G-GHT8W0QGD9']).toEqual(false)
    })

    it('handles categories that do not exist', async () => {
      document.cookie =
        'design_system_cookies_policy={"grobulating":false,"version":2}'

      expect(() => {
        CookieHelpers.resetCookies()
      }).not.toThrow()
    })
  })

  describe('consent cookie version', () => {
    it('version is an integer property of the consent cookie object', async () => {
      CookieHelpers.setConsentCookie()

      expect(CookieHelpers.getConsentCookie().version).toEqual(2)
    })

    it('Cookie will not set cookies if consent cookie is old version', async () => {
      document.cookie =
        'design_system_cookies_policy={"analytics":true,"version":0}'

      CookieHelpers.setCookie('_ga', 'foo')
      expect(CookieHelpers.getCookie('_ga')).toEqual(undefined)
    })

    it('resetCookies deletes cookies if consent cookie is old version', async () => {
      document.cookie = '_ga=test'
      document.cookie =
        'design_system_cookies_policy={"analytics":false,"version":0}'

      CookieHelpers.resetCookies()

      expect(document.cookie).toEqual(
        'design_system_cookies_policy={"analytics":false,"version":0}'
      )
    })
  })

  describe('isValidConsentCookie', () => {
    it('isValidConsentCookie returns true if consent cookie is current version', async () => {
      const cookieOptions = { analytics: true, version: 2 }

      expect(CookieHelpers.isValidConsentCookie(cookieOptions)).toEqual(true)
    })

    it('isValidConsentCookie returns true if consent cookie is newer than current version', async () => {
      const cookieOptions = { analytics: true, version: 3 }

      expect(CookieHelpers.isValidConsentCookie(cookieOptions)).toEqual(true)
    })

    it('isValidConsentCookie returns false if consent cookie is older than current version', async () => {
      const cookieOptions = { analytics: true, version: 0 }

      expect(CookieHelpers.isValidConsentCookie(cookieOptions)).toEqual(false)
    })

    it('isValidConsentCookie returns false if consent cookie version is not a number', async () => {
      const cookieOptions = { analytics: true, version: 'foobar' }

      expect(CookieHelpers.isValidConsentCookie(cookieOptions)).toEqual(false)
    })
  })

  describe('deleteCookie', () => {
    it('deletes cookies set with a domain attribute', async () => {
      document.cookie = 'my_cookie=test;domain=design-system.service.gov.uk'

      CookieHelpers.deleteCookie('my_cookie')

      expect(document.cookie).toEqual('')
    })

    it('deletes cookies set without a domain attribute', async () => {
      document.cookie = 'my_cookie_2=test'

      CookieHelpers.deleteCookie('my_cookie_2')

      expect(document.cookie).toEqual('')
    })
  })

  describe('removeUACookies', () => {
    it('removes cookies specifc to UA', () => {
      document.cookie = '_gid=test'
      document.cookie = '_gat_UA-26179049-17=test'
      document.cookie = '_gat_UA-116229859-1=test'

      CookieHelpers.removeUACookies()

      expect(document.cookie).toEqual('')
    })
  })
})
