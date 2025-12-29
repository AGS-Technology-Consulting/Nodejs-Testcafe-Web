/**
 * Base Page Object
 * Contains common methods for all page objects
 * @version 1.0.0
 */

const { Selector, t } = require('testcafe');
const logger = require('../utils/logger');
const config = require('../config/config');

class BasePage {
    constructor() {
        this.baseURL = config.baseURL;
        this.timeout = config.test.selectorTimeout;
    }

    /**
     * Navigate to a specific URL
     * @param {string} path - URL path
     */
    async navigateTo(path = '') {
        const url = path.startsWith('http') ? path : `${this.baseURL}${path}`;
        logger.info(`🌐 Navigating to: ${url}`);
        await t.navigateTo(url);
    }

    /**
     * Wait for element to be visible
     * @param {Selector} selector 
     * @param {number} timeout 
     */
    async waitForElement(selector, timeout = this.timeout) {
        logger.debug(`⏳ Waiting for element: ${selector}`);
        await t.expect(selector.exists).ok({ timeout });
    }

    /**
     * Click on an element
     * @param {Selector} selector 
     */
    async click(selector) {
        await this.waitForElement(selector);
        logger.debug(`🖱️ Clicking element: ${selector}`);
        await t.click(selector);
    }

    /**
     * Type text into an input field
     * @param {Selector} selector 
     * @param {string} text 
     * @param {boolean} replace - Clear field before typing
     */
    async typeText(selector, text, replace = true) {
        await this.waitForElement(selector);
        logger.debug(`⌨️ Typing text into element: ${selector}`);
        
        if (replace) {
            await t.selectText(selector).pressKey('delete');
        }
        
        await t.typeText(selector, text);
    }

    /**
     * Get text from an element
     * @param {Selector} selector 
     * @returns {Promise}
     */
    async getText(selector) {
        await this.waitForElement(selector);
        const text = await selector.innerText;
        logger.debug(`📝 Got text from element: ${text}`);
        return text;
    }

    /**
     * Check if element is visible
     * @param {Selector} selector 
     * @returns {Promise}
     */
    async isVisible(selector) {
        const visible = await selector.visible;
        logger.debug(`👁️ Element visibility: ${visible}`);
        return visible;
    }

    /**
     * Get current URL
     * @returns {Promise}
     */
    async getCurrentURL() {
        const url = await t.eval(() => window.location.href);
        logger.debug(`🔗 Current URL: ${url}`);
        return url;
    }

    /**
     * Get page title
     * @returns {Promise}
     */
    async getPageTitle() {
        const title = await t.eval(() => document.title);
        logger.debug(`📄 Page title: ${title}`);
        return title;
    }

    /**
     * Take screenshot
     * @param {string} name - Screenshot name
     */
    async takeScreenshot(name) {
        logger.info(`📸 Taking screenshot: ${name}`);
        await t.takeScreenshot(name);
    }

    /**
     * Wait for a specific time
     * @param {number} milliseconds 
     */
    async wait(milliseconds) {
        logger.debug(`⏱️ Waiting for ${milliseconds}ms`);
        await t.wait(milliseconds);
    }
}

module.exports = BasePage;