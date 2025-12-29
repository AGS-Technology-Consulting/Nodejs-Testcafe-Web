/**
 * Logger Utility for TestCafe Framework
 * Professional logging with Winston
 * @version 1.0.0
 */

const winston = require('winston');
const fs = require('fs-extra');
const path = require('path');

class Logger {
    constructor() {
        // Ensure logs directory exists
        const logsDir = path.join(process.cwd(), 'logs');
        fs.ensureDirSync(logsDir);

        // Create logger instance
        this.logger = winston.createLogger({
            level: process.env.LOG_LEVEL || 'info',
            format: winston.format.combine(
                winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                winston.format.errors({ stack: true }),
                winston.format.printf(({ timestamp, level, message, stack }) => {
                    if (stack) {
                        return `${timestamp} [${level.toUpperCase()}] ${message}\n${stack}`;
                    }
                    return `${timestamp} [${level.toUpperCase()}] ${message}`;
                })
            ),
            transports: [
                // Console transport with colors
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.colorize(),
                        winston.format.printf(({ timestamp, level, message }) => {
                            return `${timestamp} ${level}: ${message}`;
                        })
                    )
                }),
                // File transport for all logs
                new winston.transports.File({
                    filename: path.join(logsDir, 'testcafe.log'),
                    maxsize: 5242880, // 5MB
                    maxFiles: 5
                }),
                // File transport for errors only
                new winston.transports.File({
                    filename: path.join(logsDir, 'errors.log'),
                    level: 'error',
                    maxsize: 5242880,
                    maxFiles: 5
                })
            ]
        });
    }

    /**
     * Log info message
     * @param {string} message 
     */
    info(message) {
        this.logger.info(message);
    }

    /**
     * Log error message
     * @param {string} message 
     * @param {Error} error 
     */
    error(message, error = null) {
        if (error) {
            this.logger.error(`${message}: ${error.message}`, { stack: error.stack });
        } else {
            this.logger.error(message);
        }
    }

    /**
     * Log warning message
     * @param {string} message 
     */
    warn(message) {
        this.logger.warn(message);
    }

    /**
     * Log debug message
     * @param {string} message 
     */
    debug(message) {
        this.logger.debug(message);
    }

    /**
     * Log test start
     * @param {string} testName 
     */
    testStart(testName) {
        this.info(`🧪 TEST STARTED: ${testName}`);
    }

    /**
     * Log test pass
     * @param {string} testName 
     */
    testPass(testName) {
        this.info(`✅ TEST PASSED: ${testName}`);
    }

    /**
     * Log test fail
     * @param {string} testName 
     * @param {Error} error 
     */
    testFail(testName, error) {
        this.error(`❌ TEST FAILED: ${testName}`, error);
    }

    /**
     * Print separator
     */
    separator() {
        this.info('═══════════════════════════════════════════════════════════');
    }

    /**
     * Print sub-separator
     */
    subSeparator() {
        this.info('───────────────────────────────────────────────────────────');
    }
}

module.exports = new Logger();