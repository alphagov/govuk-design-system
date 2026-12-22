import fs from 'node:fs'

import {
  getDirnameFromUrl,
  getCurrentSubpage,
  getAllPagesInSection
} from './globals.js'

const mockComponentList = ['accordion', 'button']

jest.mock('fs')

/**
 * Mocks the result of `this.lookup` in globals, which finds global variables
 * from the metalsmith context eg: permalink as we don't have access to the
 * Nunjucks context during tests.
 *
 * @param {object} lookups - global variables to mock of the format
 *   `{ variable: value }`
 * @returns {{lookup: (string: string) => string}} - Nunjucks context object
 *   with the `lookup` function set
 */
function mockLookupContext(lookups) {
  return {
    lookup(string) {
      return lookups[string]
    }
  }
}

describe('Globals', () => {
  describe('getDirnameFromUrl', () => {
    it.each([
      {
        permalink: 'basename/dirname',
        output: 'dirname',
        ancestor: 1
      },
      {
        permalink: 'basename/basenameagain/dirname',
        output: 'dirname',
        ancestor: 1
      },
      {
        permalink: 'basename/dirname/',
        output: 'dirname',
        ancestor: 1
      },
      {
        permalink: 'basename/dirname/',
        output: 'basename',
        ancestor: 2
      },
      {
        permalink: '/grandbasename/basename/dirname/',
        output: 'basename',
        ancestor: 2
      },
      {
        permalink: '/grandbasename/basename/dirname/',
        output: 'grandbasename',
        ancestor: 3
      },
      {
        permalink: undefined,
        output: undefined,
        ancestor: 1
      }
    ])(
      "Given a permalink of '$permalink' and an ancestor level of `$ancestor`, returns '$output'",
      ({ permalink, ancestor, output }) => {
        const result = getDirnameFromUrl.call(
          mockLookupContext({ permalink }),
          ancestor
        )

        expect(result).toEqual(output)
      }
    )
  })
  describe('getCurrentSubpage', () => {
    it.each([
      {
        permalink: 'basename/dirname/history',
        output: {
          label: 'History',
          url: 'history',
          pageTitle: 'Change history'
        }
      },
      {
        permalink: 'basename/dirname/mystery',
        output: false
      }
    ])(
      "Given a permalink of '$permalink', returns '$output'",
      ({ permalink, output }) => {
        const result = getCurrentSubpage.call(mockLookupContext({ permalink }))

        expect(result).toEqual(output)
      }
    )
  })
  describe('getAllPagesInSection', () => {
    beforeEach(() => {
      // Mock `readdirSync` so we test the result of `getAllPagesInSection`
      // against 'fixed' data
      jest.mocked(fs.readdirSync).mockReturnValue(mockComponentList)
    })

    it('returns all pages in the components section', () => {
      const result = getAllPagesInSection('components')
      expect(result).toEqual(mockComponentList)
    })

    it('throws an error if a string other than one of the top-level sections in the navigation config is passed to it', () => {
      expect(() => getAllPagesInSection('pizza')).toThrow(
        "'pizza' is not one of the specified top-level sections in the navigation config."
      )
    })
  })
})
