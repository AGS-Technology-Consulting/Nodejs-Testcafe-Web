/**
 * API Helper for TestCafe Framework
 * Professional API integration with Jenkins for test execution tracking
 * @framework TestCafe
 * @version 1.0.0
 */

const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const logger = require('./logger');
const config = require('../config/config');

class APIHelper {
    constructor() {
        // Environment detection
        this.isJenkins = config.jenkins.isJenkins;
        
        // API Configuration
        this.apiBaseURL = config.api.baseURL;
        this.apiToken = config.api.token;
        this.orgId = config.api.orgId;
        this.createdBy = config.api.createdBy;
        
        // API Headers
        this.headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.apiToken}`
        };
        
        // Configuration
        this.timeout = 10000;
        this.pipelineRunId = null;
        this.startTime = null;
        this.testStartTime = null;
        
        // Test case tracking
        this.testCasesFile = path.join(process.cwd(), 'testcafe-results', '.test-cases.json');
        this.resultsDir = path.join(process.cwd(), 'testcafe-results');
        
        // Ensure results directory exists
        this.initializeResultsDirectory();
    }

    // ==================== INITIALIZATION ====================

    initializeResultsDirectory() {
        try {
            if (!fs.existsSync(this.resultsDir)) {
                fs.mkdirSync(this.resultsDir, { recursive: true });
                logger.info('📁 Created results directory');
            }
        } catch (error) {
            logger.error('❌ Could not create results directory', error);
        }
    }

    // ==================== UTILITY METHODS ====================

    getCurrentTimestamp() {
        return new Date().toISOString();
    }

    getPipelineRunId() {
        if (!this.pipelineRunId) {
            this.pipelineRunId = process.env.PIPELINE_RUN_ID || null;
        }
        return this.pipelineRunId;
    }

    clearTestCasesFile() {
        try {
            fs.ensureDirSync(path.dirname(this.testCasesFile));
            fs.writeJsonSync(this.testCasesFile, [], { spaces: 2 });
            logger.info('🗑️ Test cases file cleared');
        } catch (error) {
            logger.error('⚠️ Could not clear test cases file', error);
        }
    }

    saveTestCaseToFile(testId, name, status, duration) {
        try {
            let testCases = [];
            if (fs.existsSync(this.testCasesFile)) {
                testCases = fs.readJsonSync(this.testCasesFile);
            }

            testCases.push({
                test_id: testId,
                name: name,
                status: status,
                duration: duration,
                timestamp: this.getCurrentTimestamp()
            });

            fs.writeJsonSync(this.testCasesFile, testCases, { spaces: 2 });
            logger.info(`💾 Test case saved: ${name}`);
        } catch (error) {
            logger.error('⚠️ Could not save test case', error);
        }
    }

    readTestCasesFromFile() {
        try {
            if (!fs.existsSync(this.testCasesFile)) {
                logger.warn('⚠️ Test cases file not found');
                return [];
            }

            const testCases = fs.readJsonSync(this.testCasesFile);
            logger.info(`📖 Read ${testCases.length} test cases from file`);
            return testCases;
        } catch (error) {
            logger.error('⚠️ Could not read test cases file', error);
            return [];
        }
    }

    // ==================== API METHODS ====================

    /**
     * API-1: Create Pipeline Run (Before All Tests)
     */
    async beforeAllTests(frameworkName = 'testcafe') {
        if (!this.isJenkins) {
            logger.warn('⚠️ Local run detected - Skipping API calls');
            logger.info('💡 Set JENKINS_URL or BUILD_NUMBER environment variable to enable API tracking');
            return null;
        }

        this.startTime = new Date();
        this.clearTestCasesFile();

        logger.info('');
        logger.separator();
        logger.info('📡 API-1: Creating Pipeline Run with Jenkins Metadata');
        logger.separator();
        logger.info(`⏰ Start Time: ${this.getCurrentTimestamp()}`);

        try {
            const buildNumber = parseInt(config.jenkins.buildNumber) || 0;

            const payload = {
                name: config.jenkins.jobName,
                repo_name: 'testcafe-nodejs-automation',
                environment: process.env.TEST_ENV || 'qa',
                org: this.orgId,
                created_by: this.createdBy,
                build_number: buildNumber,
                status: 'running',
                branch: config.jenkins.gitBranch,
                triggered_by: config.jenkins.triggeredBy,
                start_time: this.getCurrentTimestamp(),
                total_tests: 0,
                passed: 0,
                failed: 0,
                aborted: 0,
                framework: frameworkName,
                browser: config.browser
            };

            logger.info(`📤 API Endpoint: ${this.apiBaseURL}/api/pipeline-runs/`);
            logger.debug(`📦 Payload: ${JSON.stringify(payload, null, 2)}`);

            const response = await axios.post(
                `${this.apiBaseURL}/api/pipeline-runs/`,
                payload,
                {
                    headers: this.headers,
                    timeout: this.timeout
                }
            );

            if (response.status >= 200 && response.status < 300) {
                const data = response.data;
                this.pipelineRunId = data.pipeline_run?.run_id || data.id;
                
                // Store in environment variable
                process.env.PIPELINE_RUN_ID = this.pipelineRunId;

                logger.info('');
                logger.info('✅ API-1 SUCCESS: Pipeline Run Created');
                logger.info(`🆔 Pipeline Run ID: ${this.pipelineRunId}`);
                logger.info(`🏗️ Build Number: ${buildNumber}`);
                logger.info(`🌿 Branch: ${config.jenkins.gitBranch}`);
                logger.info(`🌐 Browser: ${config.browser}`);
                logger.info(`👤 Triggered By: ${config.jenkins.triggeredBy}`);
                logger.separator();
                logger.info('');

                return data;
            } else {
                logger.error('❌ API-1 ERROR: Unexpected Response');
                logger.error(`Status Code: ${response.status}`);
                return null;
            }
        } catch (error) {
            logger.error('❌ API-1 ERROR', error);
            return null;
        }
    }

    markTestStart() {
        this.testStartTime = new Date();
    }

    /**
     * API-3: Create Test Case (After Each Test)
     */
    async afterEachTest(testTitle, testStatus, errorMessage = null) {
        if (!this.isJenkins) {
            return null;
        }

        const pipelineRunId = this.getPipelineRunId();
        
        if (!pipelineRunId) {
            logger.error('❌ API-3 Skipped: No Pipeline Run ID available');
            return null;
        }

        // Calculate duration
        const endTime = new Date();
        const durationMs = this.testStartTime 
            ? (endTime - this.testStartTime) 
            : 0;
        const durationSeconds = durationMs / 1000.0;

        // Map TestCafe status to API status
        const statusMap = {
            'passed': 'passed',
            'failed': 'failed',
            'skipped': 'skipped'
        };
        const apiStatus = statusMap[testStatus] || 'failed';

        const statusEmoji = {
            'passed': '✅',
            'failed': '❌',
            'skipped': '⏭️'
        };

        logger.info('');
        logger.subSeparator();
        logger.info(`📡 API-3: Creating Test Case - ${statusEmoji[apiStatus]} ${testTitle}`);
        logger.info(`⏱️ Duration: ${durationSeconds.toFixed(2)}s | Status: ${apiStatus.toUpperCase()}`);

        try {
            const payload = {
                name: testTitle,
                status: apiStatus,
                run: pipelineRunId,
                duration: parseFloat(durationSeconds.toFixed(2)),
                created_at: this.getCurrentTimestamp(),
                start_time: this.testStartTime ? this.testStartTime.toISOString() : this.getCurrentTimestamp()
            };

            if (errorMessage && apiStatus === 'failed') {
                payload.error_message = errorMessage.substring(0, 500);
            }

            const response = await axios.post(
                `${this.apiBaseURL}/api/test-cases/`,
                payload,
                {
                    headers: this.headers,
                    timeout: this.timeout
                }
            );

            if (response.status >= 200 && response.status < 300) {
                const data = response.data;
                const testCaseId = data.test_id || 'N/A';

                logger.info(`✅ API-3 SUCCESS: Test Case Created`);
                logger.info(`🆔 Test Case ID: ${testCaseId}`);

                this.saveTestCaseToFile(testCaseId, testTitle, apiStatus, durationSeconds);

                return data;
            } else {
                logger.error(`❌ API-3 ERROR: ${response.status}`);
                return null;
            }
        } catch (error) {
            logger.error('❌ API-3 ERROR', error);
            return null;
        }
    }

    /**
     * API-4: Update Pipeline Run (After All Tests)
     */
    async afterAllTests() {
        if (!this.isJenkins) {
            logger.warn('⚠️ Local run - Skipping API calls');
            return null;
        }

        const pipelineRunId = this.getPipelineRunId();
        
        if (!pipelineRunId) {
            logger.error('❌ API-4 Skipped: No Pipeline Run ID available');
            return null;
        }

        logger.info('');
        logger.separator();
        logger.info('📡 API-4: Updating Pipeline Run with Final Results');
        logger.separator();

        try {
            const testCases = this.readTestCasesFromFile();

            let finalTotal, finalPassed, finalFailed, finalSkipped;

            if (testCases.length > 0) {
                finalTotal = testCases.length;
                finalPassed = testCases.filter(tc => tc.status === 'passed').length;
                finalFailed = testCases.filter(tc => tc.status === 'failed').length;
                finalSkipped = testCases.filter(tc => tc.status === 'skipped').length;
            } else {
                finalTotal = 0;
                finalPassed = 0;
                finalFailed = 0;
                finalSkipped = 0;
            }

            const finalStatus = finalFailed === 0 ? 'passed' : 'failed';
            const endTime = new Date();
            const durationSeconds = this.startTime 
                ? Math.floor((endTime - this.startTime) / 1000) 
                : 0;

            const payload = {
                status: finalStatus,
                end_time: this.getCurrentTimestamp(),
                duration: durationSeconds,
                total_tests: finalTotal,
                passed: finalPassed,
                failed: finalFailed,
                aborted: finalSkipped
            };

            logger.info(`📤 API Endpoint: ${this.apiBaseURL}/api/pipeline-runs/${pipelineRunId}/`);
            logger.debug(`📦 Payload: ${JSON.stringify(payload, null, 2)}`);

            const response = await axios.patch(
                `${this.apiBaseURL}/api/pipeline-runs/${pipelineRunId}/`,
                payload,
                {
                    headers: this.headers,
                    timeout: this.timeout
                }
            );

            if (response.status >= 200 && response.status < 300) {
                logger.info('');
                logger.info('✅ API-4 SUCCESS: Pipeline Run Updated');
                logger.subSeparator();
                logger.info(`📊 Final Status: ${finalStatus.toUpperCase()}`);
                logger.info(`⏱️ Total Duration: ${durationSeconds}s`);
                logger.info(`📈 Test Summary:`);
                logger.info(`   Total Tests: ${finalTotal}`);
                logger.info(`   ✅ Passed: ${finalPassed}`);
                logger.info(`   ❌ Failed: ${finalFailed}`);
                logger.info(`   ⏭️ Skipped: ${finalSkipped}`);
                logger.separator();
                logger.info('');

                return response.data;
            } else {
                logger.error(`❌ API-4 ERROR: ${response.status}`);
                return null;
            }
        } catch (error) {
            logger.error('❌ API-4 ERROR', error);
            return null;
        }
    }
}

module.exports = new APIHelper();