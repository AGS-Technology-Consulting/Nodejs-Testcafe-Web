pipeline {
    agent any
    
    environment {
        JENKINS_URL = "${env.JENKINS_URL}"
        BUILD_NUMBER = "${env.BUILD_NUMBER}"
        BUILD_URL = "${env.BUILD_URL}"
        JOB_NAME = "${env.JOB_NAME}"
        GIT_BRANCH = "${env.GIT_BRANCH}"
        GIT_COMMIT = "${env.GIT_COMMIT}"
        BUILD_USER = "${env.BUILD_USER_ID}"
        WORKSPACE = "${env.WORKSPACE}"
        
        // API Configuration
        API_BASE_URL = credentials('api-base-url')
        API_TOKEN = credentials('api-token')
        ORG_ID = credentials('org-id')
        CREATED_BY = credentials('created-by')
        
        // Test Configuration
        BASE_URL = 'https://the-internet.herokuapp.com'
        BROWSER = 'chrome:headless'
        TEST_ENV = 'qa'
    }
    
    parameters {
        choice(
            name: 'BROWSER_CHOICE',
            choices: ['chrome:headless', 'chrome', 'firefox', 'edge'],
            description: 'Select browser for test execution'
        )
        choice(
            name: 'TEST_ENV',
            choices: ['qa', 'staging', 'production'],
            description: 'Select test environment'
        )
    }
    
    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }
    
    stages {
        stage('Checkout') {
            steps {
                script {
                    echo '📦 Checking out code from repository...'
                    checkout scm
                }
            }
        }
        
        stage('Setup Environment') {
            steps {
                script {
                    echo '🔧 Setting up Node.js environment...'
                    
                    // Install Node.js dependencies
                    sh '''
                        node --version
                        npm --version
                        npm install
                    '''
                }
            }
        }
        
        stage('Run Tests') {
            steps {
                script {
                    echo '🧪 Running TestCafe tests...'
                    
                    // Run TestCafe tests
                    sh """
                        export BROWSER='${params.BROWSER_CHOICE}'
                        export TEST_ENV='${params.TEST_ENV}'
                        npm run test:jenkins
                    """
                }
            }
        }
        
        stage('Generate Reports') {
            steps {
                script {
                    echo '📊 Generating test reports...'
                    
                    // Archive test results
                    archiveArtifacts artifacts: 'testcafe-results/**/*', allowEmptyArchive: true
                    archiveArtifacts artifacts: 'screenshots/**/*', allowEmptyArchive: true
                    archiveArtifacts artifacts: 'logs/**/*', allowEmptyArchive: true
                }
            }
        }
    }
    
    post {
        always {
            script {
                echo '🧹 Cleaning up workspace...'
                
                // Publish test results
                publishHTML([
                    allowMissing: false,
                    alwaysLinkToLastBuild: true,
                    keepAll: true,
                    reportDir: 'testcafe-results',
                    reportFiles: 'report.json',
                    reportName: 'TestCafe Report'
                ])
            }
        }
        
        success {
            script {
                echo '✅ Pipeline completed successfully!'
            }
        }
        
        failure {
            script {
                echo '❌ Pipeline failed!'
            }
        }
    }
}