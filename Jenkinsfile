pipeline {
    agent any

    parameters {
        choice(
            name: 'ENVIRONMENT',
            choices: ['dev', 'staging', 'prod'],
            description: 'Select deployment environment'
        )
    }

    environment {
        DOCR_REGISTRY = "registry.digitalocean.com/learnep-docr-${params.ENVIRONMENT}"
        FRONTEND_IMAGE_LATEST = "${DOCR_REGISTRY}/frontend:latest"
    }

    stages {

        /* ----------------------------------------
         * CHECKOUT
         * ---------------------------------------- */
        stage('Checkout Frontend') {
            steps {
                echo "Checking out frontend repository..."
                checkout scm
            }
        }

        /* ----------------------------------------
         * PROD DEPLOYMENT PROTECTION
         * ---------------------------------------- */
        stage('Protect Production From Non-Main Branch') {
            when {
                expression { params.ENVIRONMENT == 'prod' }
            }
            steps {
                script {
                    def branch = sh(
                        script: "git rev-parse --abbrev-ref HEAD",
                        returnStdout: true
                    ).trim()

                    if (branch != 'main') {
                        error """
PRODUCTION DEPLOYMENT BLOCKED!
You are trying to deploy branch '${branch}' to PROD.
Only the 'main' branch is allowed to deploy to production.
"""
                    }

                    echo "Production deployment approved for branch: ${branch}"
                }
            }
        }

        /* ----------------------------------------
         * IMAGE TAGGING (BRANCH + GIT SHA)
         * ---------------------------------------- */
        stage('Set Image Tag From Git Branch & SHA') {
            steps {
                script {
                    def gitSha = sh(
                        script: "git rev-parse --short HEAD",
                        returnStdout: true
                    ).trim()

                    def gitBranch = sh(
                        script: "git rev-parse --abbrev-ref HEAD",
                        returnStdout: true
                    ).trim()

                    def safeBranch = gitBranch.replaceAll('/', '-')

                    env.FRONTEND_IMAGE_TAG = "${safeBranch}-${gitSha}"
                    env.FRONTEND_IMAGE = "${DOCR_REGISTRY}/frontend:${env.FRONTEND_IMAGE_TAG}"

                    echo "Image Tag: ${env.FRONTEND_IMAGE}"
                }
            }
        }

        /* ----------------------------------------
         * DOCKER LOGIN + CACHE
         * ---------------------------------------- */
        stage('Docker Login (Pre-Build Cache)') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'docr-credentials',
                        usernameVariable: 'DOCR_USERNAME',
                        passwordVariable: 'DOCR_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -e
                        echo "$DOCR_PASSWORD" | docker login $DOCR_REGISTRY -u "$DOCR_USERNAME" --password-stdin
                        docker pull $FRONTEND_IMAGE_LATEST || true
                    '''
                }
            }
        }

        /* ----------------------------------------
         * BUILD WITH CACHE
         * ---------------------------------------- */
        stage('Build Docker Image (With Cache)') {
            steps {
                sh '''
                    set -e
                    docker build \
                      --cache-from $FRONTEND_IMAGE_LATEST \
                      -t $FRONTEND_IMAGE \
                      -t $FRONTEND_IMAGE_LATEST \
                      .
                '''
            }
        }

        /* ----------------------------------------
         * PUSH TO DOCR
         * ---------------------------------------- */
        stage('Push Docker Image') {
            steps {
                sh '''
                    set -e
                    docker push $FRONTEND_IMAGE
                    docker push $FRONTEND_IMAGE_LATEST
                '''
            }
        }
    }

    /* ----------------------------------------
     * POST ACTIONS
     * ---------------------------------------- */
    post {
        always {
            echo "Cleaning up Docker artifacts..."
            sh '''
                docker rmi $FRONTEND_IMAGE || true
                docker rmi $FRONTEND_IMAGE_LATEST || true
                docker image prune -af || true
                docker container prune -f || true
                docker network prune -f || true
                docker volume prune -f || true
            '''
        }

        success {
            echo "Triggering DevOps deployment pipeline for ${params.ENVIRONMENT}..."

            sh """
                curl -X POST -u 'jenkins_user:jenkins_api_token' \
                     https://jenkins.example.com/job/devops-deploy/buildWithParameters \
                     --data-urlencode "FRONTEND_TAG=${FRONTEND_IMAGE_TAG}" \
                     --data-urlencode "ENVIRONMENT=${params.ENVIRONMENT}"
            """
        }
    }
}
