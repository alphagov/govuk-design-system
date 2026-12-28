import { Component } from 'govuk-frontend'

/**
 * The naming of things is a little complicated in here.
 * For reference:
 *
 * - AppTabs - this JS module
 * - app-tabs, js-tabs - groups of classes used by the tabs component
 * - mobile tabs - the controls to show or hide panels on mobile; these are functionally closer to being an accordion than tabs
 * - desktop tabs - the controls to show, hide or switch panels on tablet/desktop
 * - panels - the content that is shown/hidden/switched; same across all breakpoints
 */
export default class AppTabs extends Component {
  static moduleName = 'app-tabs'

  /**
   * @param {Element} $module - HTML element
   */
  constructor($module) {
    super($module)

    this.$mobileTabs = this.$root.querySelectorAll('.js-tabs__heading a')
    this.$desktopTabs = this.$root.querySelectorAll('.js-tabs__item a')
    this.$panels = this.$root.querySelectorAll('.js-tabs__container')

    // Enhance mobile tabs into buttons
    this.enhanceMobileTabs()

    // Add bindings to desktop tabs
    for (const $tab of this.$desktopTabs) {
      $tab.addEventListener('click', (event) => this.onClick(event))
    }

    // Reset all tabs and panels to closed state
    // We also add all our default ARIA goodness here
    this.resetTabs()

    // Show the first panel already open if the `open` attribute is present
    if (this.$root.dataset.open) {
      this.openPanel(this.$panels[0].id)
    }
  }

  /**
   * Handle tab clicks
   *
   * @param {Event} event - Click event
   */
  onClick(event) {
    event.preventDefault()

    const $currentTab = event.target
    if (!($currentTab instanceof HTMLElement)) {
      return
    }

    const panelId = $currentTab.getAttribute('aria-controls')
    if (!panelId) {
      return
    }

    const $panel = this.getPanel(panelId)

    if (!$panel) {
      throw new Error(`Invalid example ID given: ${panelId}`)
    }

    const isTabAlreadyOpen =
      $currentTab.getAttribute('aria-expanded') === 'true'

    // If the panel that's been called is already open, close it.
    // Otherwise, close all panels and open the one requested.
    if (isTabAlreadyOpen) {
      this.closePanel(panelId)
    } else {
      this.resetTabs()
      this.openPanel(panelId)
    }
  }

  /**
   * Enhances mobile tab anchors to buttons elements
   *
   * On mobile, tabs act like an accordion and are semantically more similar to
   * buttons than links, so let's use the appropriate element
   */
  enhanceMobileTabs() {
    // Loop through mobile tabs...
    for (const $tab of this.$mobileTabs) {
      // ...construct a button equivalent of each anchor...
      const $button = document.createElement('button')
      $button.setAttribute('aria-controls', $tab.getAttribute('aria-controls'))
      $button.dataset.track = $tab.dataset.track
      $button.classList.add('app-tabs__heading-button')
      $button.innerHTML = $tab.innerHTML
      // ...bind controls...
      $button.addEventListener('click', (event) => this.onClick(event))
      // ...and replace the anchor with the button
      $tab.parentElement.appendChild($button)
      $tab.remove()
    }

    // Replace the value of $mobileTabs with the new buttons
    this.$mobileTabs = this.$root.querySelectorAll('.js-tabs__heading button')
  }

  /**
   * Reset tabs and panels to closed state
   */
  resetTabs() {
    for (const $panel of this.$panels) {
      // We don't want to hide the panel if there are no tabs present to show it
      if (!$panel.classList.contains('js-tabs__container--no-tabs')) {
        this.closePanel($panel.id)
      }
    }
  }

  /**
   * Open a panel and set the associated controls and styles
   *
   * @param {string} panelId - Tab panel ID
   */
  openPanel(panelId) {
    if (!panelId) {
      return
    }

    const $panel = this.getPanel(panelId)
    if (!$panel) {
      return
    }

    const $mobileTab = this.getMobileTab(panelId)
    const $desktopTab = this.getDesktopTab(panelId)

    // Panels can exist without associated tabs–for example if there's a single
    // panel that's open by default–so make sure they actually exist before use
    if (
      $mobileTab &&
      $desktopTab &&
      $mobileTab.parentElement &&
      $desktopTab.parentElement
    ) {
      $mobileTab.setAttribute('aria-expanded', 'true')
      $mobileTab.parentElement.classList.add('app-tabs__heading--current')
      $desktopTab.setAttribute('aria-expanded', 'true')
      $desktopTab.parentElement.classList.add('app-tabs__item--current')
    }

    $panel.removeAttribute('hidden')
  }

  /**
   * Close a panel and set the associated controls and styles
   *
   * @param {string} panelId - Tab panel ID
   */
  closePanel(panelId) {
    if (!panelId) {
      return
    }

    const $panel = this.getPanel(panelId)
    if (!$panel) {
      return
    }

    const $mobileTab = this.getMobileTab(panelId)
    const $desktopTab = this.getDesktopTab(panelId)

    // Panels can exist without associated tabs–for example if there's a single
    // panel that's open by default–so make sure they actually exist before use
    if (
      $mobileTab &&
      $desktopTab &&
      $mobileTab.parentElement &&
      $desktopTab.parentElement
    ) {
      $mobileTab.setAttribute('aria-expanded', 'false')
      $mobileTab.parentElement.classList.remove('app-tabs__heading--current')
      $desktopTab.setAttribute('aria-expanded', 'false')
      $desktopTab.parentElement.classList.remove('app-tabs__item--current')
    }

    $panel.setAttribute('hidden', 'hidden')
  }

  /**
   * Helper function to get a specific mobile tab by the associated panel ID
   *
   * @param {string} panelId - Tab panel ID
   * @returns {HTMLButtonElement | undefined} Mobile tab button
   */
  getMobileTab(panelId) {
    let result

    for (const $tab of this.$mobileTabs) {
      if ($tab.getAttribute('aria-controls') === panelId) {
        result = $tab
      }
    }

    return result
  }

  /**
   * Helper function to get a specific desktop tab by the associated panel ID
   *
   * @param {string} panelId - Tab panel ID
   * @returns {HTMLAnchorElement | null | undefined} If `.app-tabs` isn't
   *   present, return undefined. If `.app-tabs` is present, return either the
   *   tab container anchor element or `null` if `querySelector` can't find the
   *   tab container with the specified `panelId`.
   */
  getDesktopTab(panelId) {
    const $desktopTabContainer = this.$root.querySelector('.app-tabs')
    if ($desktopTabContainer) {
      return $desktopTabContainer.querySelector(`[aria-controls="${panelId}"]`)
    }
  }

  /**
   * Helper function to get a specific panel by ID
   *
   * @param {string} panelId - Tab panel ID
   * @returns {HTMLElement | null} Tab panel
   */
  getPanel(panelId) {
    return document.querySelector(`#${panelId}`)
  }
}
