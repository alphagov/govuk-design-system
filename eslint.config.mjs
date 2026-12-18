import { fileURLToPath } from 'node:url'

import JsConfigs from '@eslint/js'
import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config'
import PrettierConfig from 'eslint-config-prettier'
import xoConfig from 'eslint-config-xo'
import ESXPlugin from 'eslint-plugin-es-x'
import { configs as ImportXConfigs } from 'eslint-plugin-import-x'
import { configs as JsdocConfigs } from 'eslint-plugin-jsdoc'
import NodePlugin from 'eslint-plugin-n'
import PromisePlugin from 'eslint-plugin-promise'
import globals from 'globals'

const gitignorePath = [fileURLToPath(new URL('.gitignore', import.meta.url))]

export default defineConfig([
  globalIgnores([
    // Enable dotfile linting
    '!.*',
    // The canary file is only used in reporting if the website is down or not.
    // We don't care about linting it
    'src/__canary__.html',
    // Used to specify govuk-frontend's component types to circumvent ts errors.
    // We don't care about linting this as a typescript file, so ignore so to
    // not trigger failures from @eslint-typescript or jsdoc
    'src/global.d.ts'
  ]),
  includeIgnoreFile(gitignorePath, { gitignoreResolution: true }),
  {
    // XO offers a set of opinionated best practices that nudge us towards
    // modern JavaScript. We need to adjust of couple of their rules to suit
    // our browser support or improve legibility.
    // Configuration: https://github.com/xojs/eslint-config-xo/blob/main/index.js
    name: 'govuk-design-system-xo',
    extends: [
      ...xoConfig({
        space: true,
        semicolon: false,
        prettier: 'compat'
      })
    ],
    rules: {
      // The rules is stylistic and makes some arrow functions less readable,
      // even with its `as-needed` config, so we'll leave it off and trust
      // human eye
      'arrow-body-style': 'off',
      // `[0-9]` is easier ot understand at a glance than `\d`
      'regexp/prefer-d': 'off',
      // `append()` is just shy of our browser support, only being available in
      // Edge in v17 when our browser support currently extends back to v16
      'unicorn/prefer-dom-node-append': 'off',
      // `getHTML()` and `setHTML()` are still very new and not within the scope
      // of our browser support
      'unicorn/prefer-dom-node-html-methods': 'off',
      // `CSS.escape` isn't supported by Edge 16-18
      'unicorn/require-css-escape': 'off',
      // Some properties come from 3rd party APIs whose casing we can't control
      camelcase: [
        'error',
        {
          allow: [
            'event_data',
            'issue_number',
            'comment_id',
            'indent_size',
            'max_preserve_newlines',
            'wrap_attributes',
            'case_insensitive'
          ]
        }
      ],
      // Ignore linting '__tests__' as this rule doesn't respect trailing
      // underscored directories like this.
      // This is resolved in eslint-plugin-unicorn v81.0.2. However we're
      // currently on v80.0.0, via eslint-config-xo v8.0.0. This can be removed
      // once eslint-config-xo upgrades to include
      // eslint-plugin-unicorn =< v81.0.2
      'unicorn/filename-case': ['error', { ignore: ['__tests__'] }],

      // Allow for 'application' in filenames
      'unicorn/name-replacements': [
        'error',
        {
          replacements: {
            application: {
              app: false
            }
          }
        }
      ],

      // Allow for asterisk prefixes in line with how most IDE's tend to
      // auto-generate JSDoc comment blocks
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off'
    }
  },
  {
    // General rules targeting all JavaScript files (including examples in Markdown)
    name: 'govuk-design-system-js',
    extends: [
      // Keep our imports tidy and make sure they import existing modules
      // https://github.com/un-ts/eslint-plugin-import-x/blob/master/src/config/recommended.ts
      ImportXConfigs['flat/recommended'],
      // Keep our JSDoc tidy
      // https://github.com/gajus/eslint-plugin-jsdoc/blob/main/src/index.js#L437
      JsdocConfigs['flat/recommended-typescript-flavor'],
      // Node best practices
      // We use a mix of Common and Modules so use this config to avoid clashing
      // import styles. This config merges the module and cjs recommended configs,
      // which themselves import the node plugin's recommended config.
      // https://github.com/eslint-community/eslint-plugin-n/blob/master/lib/index.js#L39
      NodePlugin.configs['flat/mixed-esm-and-cjs'],
      // Best practices for using `Promise`
      // https://github.com/eslint-community/eslint-plugin-promise/blob/main/index.js#L3
      PromisePlugin.configs['flat/recommended'],
      // Recommended JavaScript rules
      // https://github.com/eslint/eslint/blob/main/packages/js/src/configs/eslint-recommended.js
      JsConfigs.configs.recommended
    ],
    files: [
      '**/*.{cjs,js,mjs}',

      // Check markdown `*.md` contains valid code blocks
      // https://github.com/eslint/eslint-plugin-markdown#advanced-configuration
      '**/*.md/*.{cjs,js,mjs}'
    ],
    languageOptions: {
      parserOptions: { ecmaVersion: 'latest' }
    },
    rules: {
      // Check import or require statements are A-Z ordered
      'import-x/order': [
        'error',
        {
          alphabetize: { order: 'asc' },
          'newlines-between': 'always'
        }
      ],

      // JSDoc blocks are optional by default
      'jsdoc/require-jsdoc': 'off',

      // Check for valid formatting
      'jsdoc/check-line-alignment': [
        'warn',
        'never',
        {
          wrapIndent: '  '
        }
      ],

      // Add unknown @jest-environment tag name
      'jsdoc/check-tag-names': [
        'warn',
        {
          definedTags: ['jest-environment']
        }
      ],

      // Require hyphens before param description
      // Aligns with TSDoc style: https://tsdoc.org/pages/tags/param/
      'jsdoc/require-hyphen-before-param-description': 'warn',

      // Maintain new line after description
      'jsdoc/tag-lines': [
        'warn',
        'never',
        {
          startLines: 1
        }
      ],

      // Automatically use template strings
      'no-useless-concat': 'error',
      'prefer-template': 'error',

      // Give unused vars a pass on method arguments
      'no-unused-vars': [
        'error',
        {
          args: 'none'
        }
      ],

      // Retain single line JSDoc typing comments
      'unicorn/single-line-block-comment-style': [
        'error',
        'multiline',
        {
          ignore: ['^@']
        }
      ],

      // We don't want spaced comments for sourcemap URLs as they require a
      // comment format of `//#` without spaces
      '@stylistic/spaced-comment': [
        'error',
        'always',
        {
          markers: ['#']
        }
      ],

      // Use `unicorn/import-style` but allow named imports from `node:path`.
      // This is an opinion that unicorn has specifically about `node:path` on
      // the basis that "it is good to use default import as they have similar
      // functions, all likely to be utilised". We tend to use specific named
      // imports across the codebase vs the whole suite of `node:path`, plus
      // we use the variable name "path" in several places. Unpicking this is
      // a lot of effort for very little benefit.
      'unicorn/import-style': [
        'error',
        {
          styles: { path: { named: true } }
        }
      ]
    },
    settings: {
      jsdoc: {
        // Allows us to use type declarations that exist in our dependencies
        mode: 'typescript'
      }
    }
  },
  {
    // Rules for ES modules
    name: 'govuk-design-system-mjs',
    files: ['**/*.mjs'],
    rules: {
      // Require extension in the paths used for `import` so that files can be
      // loaded by browsers directly
      'import-x/extensions': [
        'error',
        'always',
        {
          ignorePackages: true,
          pattern: {
            cjs: 'always',
            js: 'always',
            mjs: 'always'
          }
        }
      ]
    }
  },
  {
    // Rules for common js and plain js files
    name: 'govuk-design-system-common-js',
    files: ['**/*.{cjs,js}'],
    rules: {
      // CommonJS file use `require` for importing so we don't need to force
      // them to use `process.getBuiltinModule` instead of it like an ES Module
      // would need to
      'n/prefer-process-get-builtin-module': 'off'
    }
  },
  {
    // Rules for code that will run in the browser
    name: 'govuk-design-system-browser-js',
    files: ['src/javascripts/**/*.mjs'],
    ignores: ['**/*.test.mjs'], // Test files don't run in the browser
    languageOptions: {
      globals: {
        ...globals.browser
      },
      parserOptions: { ecmaVersion: 'latest' }
    },
    extends: [
      // Ensure we don't use syntaxes that do not match our browser support
      // https://github.com/eslint-community/eslint-plugin-es-x/blob/master/lib/configs/flat/restrict-to-es2015.ts
      ESXPlugin.configs['restrict-to-es2015'],
      JsdocConfigs['flat/recommended-typescript-flavor']
    ],
    rules: {
      // Babel transpiles ES2020 class and static fields
      'es-x/no-class-fields': 'off',
      'es-x/no-class-static-fields': 'off',

      // Babel transpiles optional catch binding
      'es-x/no-optional-catch-binding': 'off',

      // JSDoc blocks are mandatory in source code
      'jsdoc/require-jsdoc': [
        'error',
        {
          enableFixer: false,
          require: {
            ClassDeclaration: true,
            ClassExpression: true,
            FunctionExpression: true,
            MethodDefinition: true
          }
        }
      ],

      // JSDoc @param required in (mandatory) blocks but
      // @param description is necessary in source code
      'jsdoc/require-param-description': 'warn',
      'jsdoc/require-param': 'error',

      // As well as conflicting with `es-x/no-global-this`, `window.*` is easier
      // to understand at a glance compared to `globalThis.*`
      'unicorn/prefer-global-this': 'off',

      // `replaceAll()` doesn't meet our browser support
      'unicorn/prefer-string-replace-all': 'off',

      // Tries to pick the most appropriate object iterable method for a given
      // scenario which can include `Object.entries`, which doesn't meet our
      // browser support. Unfortunately there's no further options to configure
      // this rule beyond turning it off.
      'unicorn/prefer-object-iterable-methods': 'off',

      // Clashes with `es-x/no-object-hasown`
      'prefer-object-has-own': 'off',

      // Require the 'u' flag for managing unicode regexp inputs instead of the
      // 'v' flag, which this rule prefers by default, as 'v' is only available
      // from ES2025 onwards
      'require-unicode-regexp': ['error', { requireFlag: 'u' }],

      // Logical assignment operators don't meet our browser support
      'unicorn/logical-assignment-operators': 'off',

      // The cookie store API doesn't meet our browser support
      'unicorn/no-document-cookie': 'off',

      // A lot of our analytics have systems deeply tied to setting attributes
      // on `window`. This needs deeper thought to consider how we untangle
      // that in our analytics.
      'unicorn/no-global-object-property-assignment': 'off'
    }
  },
  {
    // Rules for test files
    name: 'govuk-design-system-tests',
    files: [
      '**/*.test.{cjs,js,mjs}',
      '**/__tests__/**/*.{cjs,js,mjs}',
      '**/jest/**/*.{cjs,js,mjs}'
    ],
    languageOptions: {
      globals: {
        page: 'readonly',
        browser: 'readonly',
        jestPuppeteer: 'readonly',
        ...globals.jest,
        ...globals.browser
      }
    },
    rules: {
      // Because of `describe` and `it`, we need to be a bit looser on nesting
      // in tests
      'max-nested-callbacks': 'off'
    }
  },
  {
    // Enable markdown processor for `.md` files
    // The XO config already configures recommended rules,
    // sets up the plugin, and configures the language so markdown
    // is parsed AST and rules can check if the Markdown structure is correct.
    // https://github.com/xojs/eslint-config-xo/blob/main/source/markdown.js#L56-L69
    name: 'govuk-design-system-process-markdown',
    files: ['**/*.md'],
    // XO, however, does not set up the markdown plugin
    // to let each code blocks be linted based on their language
    // so we need to set it up as a processor
    // https://eslint.org/docs/latest/extend/custom-processors
    processor: 'markdown/markdown'
  },
  {
    // Assume markdown `*.md` JavaScript code blocks use browser globals
    name: 'govuk-design-system-markdown-javascript-examples',
    files: ['**/*.md/*.{cjs,js,mjs}'],
    languageOptions: {
      globals: {
        ...globals.browser
      }
    }
  },
  {
    // Allow anonymous default exports for config files and test fixtures
    name: 'govuk-design-system-configs-fixtures',
    files: [
      '**/*.config.{cjs,js,mjs}',
      '**/.*.{cjs,js,mjs}',
      '**/fixtures/**/*.{cjs,js,mjs}'
    ],
    rules: {
      'import-x/no-anonymous-default-export': 'off',
      'unicorn/no-anonymous-default-export': 'off'
    }
  },
  {
    // IMPORTANT: Keep after the other configuration objects and apply to all
    // files so we don't risk re-enabling rules that conflict with Prettier.
    // Disable rules that conflict with Prettier formatting
    name: 'govuk-design-system-prettier',
    extends: [PrettierConfig]
  },
  {
    // XO rules that our code breaks and we still need to review
    name: 'govuk-design-system-xo-migration',
    rules: {
      'regexp/no-super-linear-backtracking': 'off',
      'regexp/no-super-linear-move': 'off',
      'regexp/no-unused-capturing-group': 'off',
      'regexp/prefer-named-capture-group': 'off',
      'unicorn/no-negated-condition': 'off',
      'unicorn/no-null': 'off',
      'unicorn/no-unnecessary-parameters': 'off',
      'unicorn/no-unsafe-string-replacement': 'off',
      'unicorn/no-useless-template-literals': 'off',
      'unicorn/operator-assignment': 'off',
      'unicorn/prefer-add-event-listener': 'off',
      'unicorn/prefer-array-flat-map': 'off',
      'unicorn/prefer-array-some': 'off',
      'unicorn/prefer-combined-guards': 'off',
      'unicorn/prefer-continue': 'off',
      'unicorn/prefer-default-parameters': 'off',
      'unicorn/prefer-early-return': 'off',
      'unicorn/prefer-module': 'off',
      'unicorn/prefer-number-coercion': 'off',
      'unicorn/prefer-query-selector': 'off',
      'unicorn/prefer-scoped-selector': 'off',
      'unicorn/prefer-simple-condition-first': 'off',
      'unicorn/prefer-simple-sort-comparator': 'off',
      'unicorn/prefer-spread': 'off',
      'unicorn/prefer-string-slice': 'off',
      'unicorn/prefer-structured-clone': 'off',
      'unicorn/prefer-ternary': 'off',
      'unicorn/prefer-toggle-attribute': 'off',
      'unicorn/require-array-sort-compare': 'off',
      'unicorn/text-encoding-identifier-case': 'off',

      // The following only trigger for files not currently targeted by our
      // linting config. Removing them won't trigger failures if you run
      // `npm run lint:js` but will fail if you run `npx eslint .`. When
      // reviewing, consider if they should be included in our linting before
      // removing.

      // ./package.json
      'package-json/dependency-version-range': 'off',
      'package-json/no-package-manager-engines': 'off',
      'package-json/no-short-flags-in-scripts': 'off',
      'package-json/prefer-engines-range': 'off',
      'package-json/prefer-shorthand': 'off',
      'package-json/prefer-type-module': 'off',
      'package-json/sort-properties': 'off'
    }
  }
])
