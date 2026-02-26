pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }

  parameters {
    string(name: 'BRANCH', defaultValue: 'main', description: 'Branch hint for this build trigger')
  }

  environment {
    FRONTEND_DIR = 'frontend'
  }

  stages {
    stage('Checkout') {
      steps {
        script {
          echo "Requested branch: ${params.BRANCH}"
          checkout scm
        }
      }
    }

    stage('Validate Frontend') {
      steps {
        script {
          if (!fileExists("${env.FRONTEND_DIR}/index.html")) {
            error("Missing ${env.FRONTEND_DIR}/index.html")
          }
          if (!fileExists("${env.FRONTEND_DIR}/script.js")) {
            error("Missing ${env.FRONTEND_DIR}/script.js")
          }
          if (!fileExists("${env.FRONTEND_DIR}/styles.css")) {
            error("Missing ${env.FRONTEND_DIR}/styles.css")
          }
        }
      }
    }

    stage('Install Dependencies (Optional)') {
      when {
        expression { fileExists("${env.FRONTEND_DIR}/package.json") }
      }
      steps {
        dir("${env.FRONTEND_DIR}") {
          script {
            if (isUnix()) {
              sh 'npm ci'
            } else {
              bat 'npm ci'
            }
          }
        }
      }
    }

    stage('Run Tests (Optional)') {
      when {
        expression { fileExists("${env.FRONTEND_DIR}/package.json") }
      }
      steps {
        dir("${env.FRONTEND_DIR}") {
          script {
            def packageJson = readFile('package.json')
            if (packageJson.contains('"test"')) {
              if (isUnix()) {
                sh 'npm test -- --ci'
              } else {
                bat 'npm test -- --ci'
              }
            } else {
              echo 'No npm test script found. Skipping tests.'
            }
          }
        }
      }
    }

    stage('Package Frontend') {
      steps {
        script {
          if (isUnix()) {
            sh '''
              rm -rf dist
              mkdir -p dist
              cp -r frontend/* dist/
            '''
          } else {
            bat '''
              if exist dist rmdir /s /q dist
              mkdir dist
              xcopy frontend dist\\ /E /I /Y
            '''
          }
        }

        archiveArtifacts artifacts: 'dist/**,frontend/**', fingerprint: true
      }
    }
  }

  post {
    always {
      echo 'Pipeline finished.'
    }
    success {
      echo 'Frontend pipeline test passed.'
    }
    failure {
      echo 'Frontend pipeline test failed.'
    }
  }
}