pipeline {
    agent any

    options {
        skipDefaultCheckout()
        timeout(time: 60, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    // Jenkins registers these after the first build of the job.
    triggers {
        pollSCM('H/5 * * * *') // new commits, checked every 5 minutes
        cron('H 2 * * *')      // nightly run
    }

    environment {
        IMAGE = "automationex-tests:${env.BUILD_NUMBER}"
        CONTAINER = "automationex-tests-${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build image') {
            steps {
                sh 'docker build -t "$IMAGE" .'
            }
        }

        stage('Test') {
            steps {
                // The workspace is reused, so earlier results would end up in this build's report.
                sh 'rm -rf allure-results test-results playwright-report'
                sh 'docker run --init --ipc=host --name "$CONTAINER" "$IMAGE"'
            }
        }
    }

    post {
        always {
            // Copied rather than mounted: Jenkins runs in a container, so the Docker host cannot see its workspace.
            // A folder is missing if the run stopped early, which must not hide the original failure.
            sh '''
                for folder in allure-results test-results playwright-report; do
                    docker cp "$CONTAINER:/app/$folder" . || echo "No $folder to copy"
                done
            '''
            allure allureVersion: '3', includeProperties: false, results: [[path: 'allure-results']]
            archiveArtifacts artifacts: 'allure-results/**, test-results/**, playwright-report/**', allowEmptyArchive: true
        }
        cleanup {
            sh 'docker rm -f "$CONTAINER" || true'
            sh 'docker rmi "$IMAGE" || true'
        }
    }
}
