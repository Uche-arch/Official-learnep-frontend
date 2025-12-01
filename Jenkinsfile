pipeline {
    agent any

    environment {
        DOCR_REGISTRY = "registry.digitalocean.com/learnep-docr"
        FRONTEND_IMAGE_TAG = "${env.BUILD_NUMBER}"
        FRONTEND_IMAGE = "${DOCR_REGISTRY}/frontend:${FRONTEND_IMAGE_TAG}"
    }

    stages {
        stage('Checkout Frontend') {
            steps {
                echo "Checking out frontend repository..."
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                echo "Building Docker image: ${FRONTEND_IMAGE}"
                sh "docker build -t $FRONTEND_IMAGE ."
            }
        }

        stage('Login to DOCR') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'docr-credentials',
                        usernameVariable: 'DOCR_USERNAME',
                        passwordVariable: 'DOCR_PASSWORD'
                    )
                ]) {
                    echo "Logging in to DOCR..."
                    sh "echo \$DOCR_PASSWORD | docker login $DOCR_REGISTRY -u \$DOCR_USERNAME --password-stdin"
                }
            }
        }

        stage('Push Docker Image') {
            steps {
                echo "Pushing Docker image: ${FRONTEND_IMAGE}"
                sh "docker push $FRONTEND_IMAGE"
            }
        }
    }

    post {
        always {
            echo "Cleaning up Docker artifacts..."
            sh """
                docker rmi $FRONTEND_IMAGE || true
                docker image prune -af || true
                docker container prune -f || true
                docker network prune -f || true
                docker volume prune -f || true
            """
        }

        success {
            echo "Triggering DevOps deployment pipeline..."
            sh """
                curl -X POST -u 'jenkins_user:jenkins_api_token' \
                     https://jenkins.example.com/job/devops-deploy/buildWithParameters \
                     --data-urlencode "FRONTEND_TAG=${FRONTEND_IMAGE_TAG}"
            """
        }
    }
}
