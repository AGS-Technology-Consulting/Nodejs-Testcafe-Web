/**
 * Configuration File for TestCafe Framework
 * @version 1.0.0
 */

require('dotenv').config();

module.exports = {
    // Base URL
    baseURL: process.env.BASE_URL || 'https://the-internet.herokuapp.com',
    
    // Browser Configuration
    browser: process.env.BROWSER || 'chrome:headless',
    
    // API Configuration
    api: {
        baseURL: process.env.API_BASE_URL || 'https://unsobering-maribeth-hokey.ngrok-free.dev',
        token: process.env.API_TOKEN || 'D_YIqZ4D0tYVgFTWKEaRVImEpiq3vzZkOB40lKDDSRk',
        orgId: process.env.ORG_ID || '374060a8-925c-49aa-8495-8a823949f3e0',
        createdBy: process.env.CREATED_BY || 'c9279b2d-701c-48eb-9122-fbeae465771c'
    },
    
    // Test Configuration
    test: {
        timeout: parseInt(process.env.TEST_TIMEOUT) || 30000,
        assertionTimeout: parseInt(process.env.ASSERTION_TIMEOUT) || 5000,
        selectorTimeout: parseInt(process.env.SELECTOR_TIMEOUT) || 10000
    },
    
    // Jenkins Configuration
    jenkins: {
        isJenkins: process.env.JENKINS_URL !== undefined || process.env.BUILD_NUMBER !== undefined,
        buildNumber: process.env.BUILD_NUMBER || '',
        buildUrl: process.env.BUILD_URL || '',
        jobName: process.env.JOB_NAME || 'testcafe-automation',
        gitBranch: process.env.GIT_BRANCH || process.env.BRANCH_NAME || 'main',
        gitCommit: process.env.GIT_COMMIT || '',
        triggeredBy: process.env.BUILD_USER || process.env.BUILD_USER_ID || 'jenkins',
        workspace: process.env.WORKSPACE || ''
    },
    
    // Directory Configuration
    directories: {
        screenshots: 'screenshots',
        videos: 'videos',
        reports: 'testcafe-results',
        logs: 'logs'
    },
    
    // Login Credentials
    credentials: {
        validUser: {
            username: 'tomsmith',
            password: 'SuperSecretPassword!'
        },
        invalidUser: {
            username: 'invaliduser',
            password: 'invalidpassword'
        }
    }
};