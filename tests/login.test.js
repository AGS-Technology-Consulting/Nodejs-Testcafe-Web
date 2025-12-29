/**
 * Login Test Suite
 * Tests for The Internet - Login Functionality
 * @version 1.0.0
 */

import { Selector } from 'testcafe';
const LoginPage = require('../pages/LoginPage');
const config = require('../config/config');
const logger = require('../utils/logger');
const apiHelper = require('../utils/APIHelper');

// Initialize page object
const loginPage = new LoginPage();

// Test fixture
fixture`Login Tests - The Internet Herokuapp`
    .page`${config.baseURL}/login`
    .before(async ctx => {
        // Before all tests
        logger.info('');
        logger.separator();
        logger.info('🚀 STARTING TEST SUITE: Login Tests');
        logger.separator();
        
        // API: Create Pipeline Run
        await apiHelper.beforeAllTests('testcafe');
    })
    .after(async ctx => {
        // After all tests
        logger.info('');
        logger.separator();
        logger.info('🏁 FINISHING TEST SUITE: Login Tests');
        logger.separator();
        
        // API: Update Pipeline Run
        await apiHelper.afterAllTests();
    })
    .beforeEach(async t => {
        // Before each test
        apiHelper.markTestStart();
        logger.testStart(t.testRun.test.name);
    })
    .afterEach(async t => {
        // After each test
        const testName = t.testRun.test.name;
        const testPassed = !t.testRun.errs.length;
        const status = testPassed ? 'passed' : 'failed';
        
        let errorMessage = null;
        if (!testPassed && t.testRun.errs.length > 0) {
            errorMessage = t.testRun.errs[0].errMsg || t.testRun.errs[0].toString();
            logger.testFail(testName, new Error(errorMessage));
        } else {
            logger.testPass(testName);
        }
        
        // API: Create Test Case
        await apiHelper.afterEachTest(testName, status, errorMessage);
        
        logger.subSeparator();
    });

// ==================== TEST CASES ====================

test('TC-01: Verify login page loads successfully', async t => {
    logger.info('📋 Test: Verify login page loads successfully');
    
    // Verify page elements are visible
    await t
        .expect(loginPage.usernameInput.exists).ok('Username input should exist')
        .expect(loginPage.passwordInput.exists).ok('Password input should exist')
        .expect(loginPage.loginButton.exists).ok('Login button should exist');
    
    // Verify page header
    const header = await loginPage.getPageHeader();
    await t.expect(header).contains('Login', 'Page header should contain "Login"');
    
    logger.info('✅ Login page loaded successfully with all elements');
});

test('TC-02: Login with valid credentials', async t => {
    logger.info('📋 Test: Login with valid credentials');
    
    const { username, password } = config.credentials.validUser;
    
    // Perform login
    await loginPage.login(username, password);
    
    // Wait for navigation
    await t.wait(1000);
    
    // Verify login success
    const isSuccessful = await loginPage.isLoginSuccessful();
    await t.expect(isSuccessful).ok('Should navigate to secure page');
    
    // Verify success message
    const flashMessage = await loginPage.getFlashMessage();
    await t
        .expect(flashMessage).contains('You logged into a secure area', 'Should show success message')
        .expect(loginPage.logoutButton.exists).ok('Logout button should be visible');
    
    logger.info('✅ Successfully logged in with valid credentials');
    
    // Logout
    await loginPage.logout();
});

test('TC-03: Login with invalid username', async t => {
    logger.info('📋 Test: Login with invalid username');
    
    const { username, password } = config.credentials.invalidUser;
    
    // Perform login
    await loginPage.login(username, password);
    
    // Wait for error message
    await t.wait(500);
    
    // Verify login failed
    const isOnLoginPage = await loginPage.isOnLoginPage();
    await t.expect(isOnLoginPage).ok('Should remain on login page');
    
    // Verify error message
    const flashMessage = await loginPage.getFlashMessage();
    await t.expect(flashMessage).contains('Your username is invalid', 'Should show error message');
    
    logger.info('✅ Correctly rejected invalid username');
});

test('TC-04: Login with invalid password', async t => {
    logger.info('📋 Test: Login with invalid password');
    
    const validUsername = config.credentials.validUser.username;
    const invalidPassword = 'wrongpassword';
    
    // Perform login
    await loginPage.login(validUsername, invalidPassword);
    
    // Wait for error message
    await t.wait(500);
    
    // Verify login failed
    const isOnLoginPage = await loginPage.isOnLoginPage();
    await t.expect(isOnLoginPage).ok('Should remain on login page');
    
    // Verify error message
    const flashMessage = await loginPage.getFlashMessage();
    await t.expect(flashMessage).contains('Your password is invalid', 'Should show error message');
    
    logger.info('✅ Correctly rejected invalid password');
});

test('TC-05: Login with empty credentials', async t => {
    logger.info('📋 Test: Login with empty credentials');
    
    // Click login without entering credentials
    await t.click(loginPage.loginButton);
    
    // Wait for error message
    await t.wait(500);
    
    // Verify error message
    const flashMessage = await loginPage.getFlashMessage();
    await t.expect(flashMessage).contains('Your username is invalid', 'Should show error message for empty fields');
    
    logger.info('✅ Correctly rejected empty credentials');
});

test('TC-06: Verify logout functionality', async t => {
    logger.info('📋 Test: Verify logout functionality');
    
    const { username, password } = config.credentials.validUser;
    
    // Login first
    await loginPage.login(username, password);
    await t.wait(1000);
    
    // Verify login success
    await t.expect(await loginPage.isLoginSuccessful()).ok('Should be logged in');
    
    // Logout
    await loginPage.logout();
    await t.wait(500);
    
    // Verify logout success
    const isOnLoginPage = await loginPage.isOnLoginPage();
    await t.expect(isOnLoginPage).ok('Should be back on login page');
    
    // Verify logout message
    const flashMessage = await loginPage.getFlashMessage();
    await t.expect(flashMessage).contains('You logged out', 'Should show logout message');
    
    logger.info('✅ Successfully logged out');
});