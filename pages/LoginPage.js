/**
 * Login Page Object
 * Page Object Model for The Internet - Login Page
 * @version 1.0.0
 */

const { Selector } = require('testcafe');
const BasePage = require('./BasePage');
const logger = require('../utils/logger');

class LoginPage extends BasePage {
    constructor() {
        super();
        
        // Selectors
        this.usernameInput = Selector('#username');
        this.passwordInput = Selector('#password');
        this.loginButton = Selector('button[type="submit"]');
        this.flashMessage = Selector('#flash');
        this.logoutButton = Selector('.button.secondary');
        this.pageHeader = Selector('h2');
        this.subHeader = Selector('h4.subheader');
    }

    /**
     * Navigate to login page
     */
    async navigate() {
        logger.info('🔐 Navigating to Login Page');
        await this.navigateTo('/login');
    }

    /**
     * Perform login
     * @param {string} username 
     * @param {string} password 
     */
    async login(username, password) {
        logger.info(`🔑 Logging in with username: ${username}`);
        await this.typeText(this.usernameInput, username);
        await this.typeText(this.passwordInput, password);
        await this.click(this.loginButton);
    }

    /**
     * Perform logout
     */
    async logout() {
        logger.info('🚪 Logging out');
        await this.click(this.logoutButton);
    }

    /**
     * Get flash message text
     * @returns {Promise}
     */
    async getFlashMessage() {
        const message = await this.getText(this.flashMessage);
        logger.info(`💬 Flash message: ${message}`);
        return message;
    }

    /**
     * Check if flash message contains text
     * @param {string} text 
     * @returns {Promise}
     */
    async flashMessageContains(text) {
        const message = await this.getFlashMessage();
        return message.includes(text);
    }

    /**
     * Check if login was successful
     * @returns {Promise}
     */
    async isLoginSuccessful() {
        const url = await this.getCurrentURL();
        const isSecure = url.includes('/secure');
        logger.info(`✅ Login successful: ${isSecure}`);
        return isSecure;
    }

    /**
     * Check if on login page
     * @returns {Promise}
     */
    async isOnLoginPage() {
        const url = await this.getCurrentURL();
        return url.includes('/login');
    }

    /**
     * Check if logout button is visible
     * @returns {Promise}
     */
    async isLogoutButtonVisible() {
        return await this.isVisible(this.logoutButton);
    }

    /**
     * Get page header text
     * @returns {Promise}
     */
    async getPageHeader() {
        return await this.getText(this.pageHeader);
    }
}

module.exports = LoginPage;