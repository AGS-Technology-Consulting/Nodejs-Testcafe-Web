# 🚀 TestCafe Automation Framework with POM Model

A professional, production-ready TestCafe automation framework with Page Object Model design pattern, comprehensive API integration for Jenkins, and advanced logging capabilities.

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running Tests](#running-tests)
- [API Integration](#api-integration)
- [Jenkins Integration](#jenkins-integration)
- [GitHub Actions](#github-actions)
- [Logging](#logging)
- [Screenshots](#screenshots)
- [Reports](#reports)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## ✨ Features

- ✅ **Page Object Model (POM)** - Clean, maintainable test architecture
- ✅ **TestCafe Framework** - Fast, reliable E2E testing
- ✅ **API Integration** - Jenkins pipeline tracking via REST API
- ✅ **Professional Logging** - Winston-based logging system
- ✅ **Automatic Screenshots** - Captures screenshots on test failures
- ✅ **CI/CD Ready** - Jenkins and GitHub Actions integration
- ✅ **Multiple Browsers** - Chrome, Firefox, Edge support
- ✅ **Detailed Reporting** - JSON reports with test metrics
- ✅ **Environment Configuration** - Flexible config management
- ✅ **Error Handling** - Robust error handling

## 📁 Project Structure

```
testcafe-nodejs-automation/
├── .github/
│   └── workflows/
│       └── testcafe-tests.yml      # GitHub Actions workflow
├── pages/
│   ├── BasePage.js                 # Base page object with common methods
│   └── LoginPage.js                # Login page object
├── tests/
│   └── login.test.js               # Login test cases
├── utils/
│   ├── logger.js                   # Winston logger utility
│   └── APIHelper.js                # API integration helper
├── config/
│   └── config.js                   # Configuration management
├── testcafe-results/               # Test results (auto-generated)
├── screenshots/                    # Failure screenshots (auto-generated)
├── logs/                           # Log files (auto-generated)
├── reports/                        # Test reports (auto-generated)
├── .testcaferc.json               # TestCafe configuration
├── package.json                    # NPM dependencies
├── Jenkinsfile                     # Jenkins pipeline configuration
├── .gitignore                      # Git ignore rules
├── .env.example                    # Environment variables template
└── README.md                       # Documentation
```

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16.x or higher) - [Download](https://nodejs.org/)
- **npm** (v8.x or higher) - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)

### Optional
- **Jenkins** (for CI/CD integration)
- **Chrome/Firefox/Edge** browsers

## 📥 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/testcafe-nodejs-automation.git
cd testcafe-nodejs-automation
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
BASE_URL=https://the-internet.herokuapp.com
BROWSER=chrome:headless
API_BASE_URL=https://your-api-url.com
API_TOKEN=your-api-token
ORG_ID=your-org-id
CREATED_BY=your-user-id
TEST_ENV=qa
LOG_LEVEL=info
```

### 4. Verify Installation

```bash
npm test
```

## ⚙️ Configuration

### TestCafe Configuration (`.testcaferc.json`)

```json
{
  "browsers": ["chrome:headless"],
  "src": ["tests/**/*.test.js"],
  "screenshots": {
    "path": "screenshots/",
    "takeOnFails": true
  },
  "reporter": ["spec", "json"]
}
```

### Environment Configuration (`config/config.js`)

All configuration is centralized in `config/config.js`:

- Base URL
- Browser settings
- API credentials
- Timeouts
- Test credentials
- Jenkins metadata

## 🧪 Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Headless Mode

```bash
npm run test:headless
```

### Run Tests in Firefox

```bash
npm run test:firefox
```

### Run Specific Test File

```bash
testcafe chrome tests/login.test.js
```

### Run Tests with Custom Browser

```bash
testcafe "chrome:emulation:device=iphone X" tests/
```

## 🔌 API Integration

The framework includes comprehensive API integration for Jenkins pipeline tracking:

### API Endpoints Used

1. **API-1: Create Pipeline Run** (Before All Tests)
   - Creates a pipeline run record
   - Tracks build metadata
   - Returns pipeline run ID

2. **API-3: Create Test Case** (After Each Test)
   - Records individual test results
   - Tracks test duration
   - Captures error messages

3. **API-4: Update Pipeline Run** (After All Tests)
   - Updates final test statistics
   - Sets final status
   - Calculates total duration

### API Configuration

Set these environment variables:

```bash
API_BASE_URL=https://your-api-url.com
API_TOKEN=your-api-token
ORG_ID=your-org-id
CREATED_BY=your-user-id
```

### Local vs Jenkins Execution

- **Local Run**: API calls are skipped automatically
- **Jenkins Run**: API calls are triggered when `JENKINS_URL` or `BUILD_NUMBER` is present

## 🔨 Jenkins Integration

### Jenkins Setup

1. **Install Required Plugins**
   - NodeJS Plugin
   - HTML Publisher Plugin
   - Pipeline Plugin

2. **Configure NodeJS**
   - Go to: Manage Jenkins → Global Tool Configuration
   - Add NodeJS installation
   - Name: NodeJS 18
   - Version: 18.x

3. **Create Pipeline Job**
   - New Item → Pipeline
   - Name: TestCafe-Automation
   - Pipeline script from SCM
   - Repository URL: Your Git repo

4. **Add Credentials**
   - Navigate to: Manage Jenkins → Credentials
   - Add the following credentials:
     - `api-base-url`
     - `api-token`
     - `org-id`
     - `created-by`

### Jenkins Pipeline Features

- ✅ Automatic checkout
- ✅ Environment setup
- ✅ Test execution
- ✅ Report generation
- ✅ Artifact archiving
- ✅ HTML report publishing
- ✅ Email notifications (configurable)

### Running in Jenkins

```bash
# Triggered by:
- Git push
- Scheduled build
- Manual trigger
```

## 🎬 GitHub Actions

### Workflow Features

- ✅ Runs on push/PR to main/develop
- ✅ Scheduled daily runs
- ✅ Manual trigger with parameters
- ✅ Multi-browser support
- ✅ Artifact uploads
- ✅ PR comments with results

### Triggering GitHub Actions

**Push to Branch:**
```bash
git push origin main
```

**Manual Trigger:**
1. Go to Actions tab
2. Select "TestCafe Automation Tests"
3. Click "Run workflow"
4. Select browser and environment
5. Click "Run workflow"

### Required Secrets

Add these in GitHub Repository Settings → Secrets:

```
API_BASE_URL
API_TOKEN
ORG_ID
CREATED_BY
```

## 📝 Logging

### Winston Logger Features

- ✅ Console logging with colors
- ✅ File logging (testcafe.log)
- ✅ Error logging (errors.log)
- ✅ Log rotation (5MB per file, 5 files)
- ✅ Timestamp formatting
- ✅ Log levels (info, debug, error, warn)

### Log Locations

- **Console**: Real-time colored output
- **File**: `logs/testcafe.log`
- **Errors**: `logs/errors.log`

### Using Logger

```javascript
const logger = require('./utils/logger');

logger.info('This is an info message');
logger.error('This is an error', error);
logger.warn('This is a warning');
logger.debug('This is a debug message');
```

## 📸 Screenshots

### Automatic Screenshot Capture

Screenshots are automatically captured on:
- ✅ Test failures
- ✅ Assertion errors
- ✅ Timeout errors

### Screenshot Configuration

Located in `.testcaferc.json`:

```json
"screenshots": {
  "path": "screenshots/",
  "takeOnFails": true,
  "pathPattern": "${DATE}_${TIME}/${TEST}_${FILE_INDEX}.png"
}
```

### Manual Screenshots

```javascript
await loginPage.takeScreenshot('custom-screenshot');
```

### Screenshot Location

```
screenshots/
└── 2024-01-15_10-30-45/
    ├── TC-01_1.png
    ├── TC-02_1.png
    └── TC-03_1.png
```

## 📊 Reports

### JSON Report

Generated at: `testcafe-results/report.json`

Contains:
- Test results
- Duration
- Pass/fail counts
- Error details

### HTML Report (Jenkins)

Published automatically in Jenkins using HTML Publisher Plugin.

Access: Jenkins Job → HTML Report

## 🎯 Test Cases Included

### Login Test Suite

1. **TC-01**: Verify login page loads successfully
   - Validates page elements
   - Checks page header
   - Verifies input fields

2. **TC-02**: Login with valid credentials
   - Successful authentication
   - Navigation to secure area
   - Logout verification

3. **TC-03**: Login with invalid username
   - Error message validation
   - Remains on login page

4. **TC-04**: Login with invalid password
   - Error handling
   - Appropriate error message

5. **TC-05**: Login with empty credentials
   - Form validation
   - Error display

6. **TC-06**: Verify logout functionality
   - Complete logout flow
   - Session termination

## 📖 Page Object Model Structure

### BasePage

Common methods for all pages:
- `navigateTo(path)`
- `click(selector)`
- `typeText(selector, text)`
- `getText(selector)`
- `isVisible(selector)`
- `takeScreenshot(name)`
- `wait(milliseconds)`

### LoginPage

Extends BasePage with login-specific methods:
- `navigate()`
- `login(username, password)`
- `logout()`
- `getFlashMessage()`
- `isLoginSuccessful()`
- `isOnLoginPage()`

### Creating New Page Objects

```javascript
const BasePage = require('./BasePage');

class NewPage extends BasePage {
    constructor() {
        super();
        this.selector = Selector('#element');
    }
    
    async customMethod() {
        // Your logic
    }
}

module.exports = NewPage;
```

## 🏆 Best Practices

### 1. Page Objects
- ✅ Keep page objects clean and focused
- ✅ Use descriptive selector names
- ✅ Implement reusable methods in BasePage
- ✅ One page object per page/component

### 2. Test Organization
- ✅ Group related tests in fixtures
- ✅ Use descriptive test names
- ✅ Keep tests independent
- ✅ Clean up after tests

### 3. Selectors
- ✅ Prefer ID selectors when available
- ✅ Use data-testid attributes
- ✅ Avoid complex CSS selectors
- ✅ Don't use absolute XPath

### 4. Assertions
- ✅ Use meaningful assertion messages
- ✅ Assert multiple conditions
- ✅ Verify both positive and negative cases

### 5. Logging
- ✅ Log important actions
- ✅ Include test context
- ✅ Log errors with stack traces

## 🐛 Troubleshooting

### Tests Failing to Run

**Problem**: `testcafe: command not found`

**Solution**:
```bash
npm install -g testcafe
# OR
npx testcafe chrome tests/
```

### Browser Not Launching

**Problem**: Browser executable not found

**Solution**:
```bash
# For Linux
sudo apt-get install chromium-browser

# For Mac
brew install --cask google-chrome
```

### Screenshots Not Saving

**Problem**: Permission denied

**Solution**:
```bash
mkdir -p screenshots
chmod 755 screenshots
```

### API Integration Not Working

**Problem**: API calls failing in Jenkins

**Solution**:
1. Verify environment variables are set
2. Check API credentials
3. Review Jenkins console output
4. Verify network connectivity

### Tests Timing Out

**Problem**: Selector timeout errors

**Solution**:
- Increase timeout in `.testcaferc.json`
- Check element selectors
- Verify page load times
- Add explicit waits

## 📚 Additional Resources

- [TestCafe Documentation](https://testcafe.io/documentation)
- [Node.js Documentation](https://nodejs.org/docs)
- [Winston Logger](https://github.com/winstonjs/winston)
- [Axios Documentation](https://axios-http.com/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- TestCafe team for the excellent framework
- The Internet Herokuapp for test applications
- Community contributors

---

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Contact: your.email@example.com

---

**Happy Testing! 🚀**