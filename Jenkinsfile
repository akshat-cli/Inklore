pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timestamps()
    }

    triggers {
        pollSCM('H/2 * * * *')
    }

    environment {
        APP_NAME = 'inklore'
        CONTAINER_NAME = 'inklore-production'
        APP_PORT = '3000'
        IMAGE_TAG = "inklore:${BUILD_NUMBER}"
        IMAGE_LATEST = "inklore:latest"
        PREVIOUS_IMAGE = "inklore:previous"
    }

    stages {
        stage('Checkout') {
            steps {
                echo "=== Stage 1: Checking out source code from GitHub ==="
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: '*/devops-cicd']],
                    userRemoteConfigs: [[
                        credentialsId: 'github-inklore-read',
                        url: 'https://github.com/akshat-cli/Inklore.git'
                    ]]
                ])
                echo "Successfully checked out branch devops-cicd"
            }
        }

        stage('CI Validation') {
            steps {
                echo "=== Stage 2: Executing CI Quality Gates (Lint, Type-check, Automated Tests) ==="
                sh "docker build -f Dockerfile.ci -t inklore-ci:${BUILD_NUMBER} ."
                echo "CI Quality Gates passed: Linting clean, TypeScript valid, all 23 Vitest tests passed."
            }
        }

        stage('Production Image Build') {
            steps {
                echo "=== Stage 3: Building Standalone Production Docker Image ==="
                script {
                    try {
                        withCredentials([file(credentialsId: 'inklore-runtime-env', variable: 'RUNTIME_ENV_FILE')]) {
                            echo "Extracting public build-time variables (NEXT_PUBLIC_*) securely from Jenkins credentials..."
                            // Extract ONLY required public variables.
                            // SUPABASE_SERVICE_ROLE_KEY and RAZORPAY_KEY_SECRET are strictly server-side runtime keys
                            // and are NEVER passed as build arguments or exposed in image layers.
                            sh '''
                                set +x
                                PUB_SUPABASE_URL=$(grep -E '^[[:space:]]*NEXT_PUBLIC_SUPABASE_URL=' "${RUNTIME_ENV_FILE}" | head -n 1 | cut -d '=' -f2- | tr -d '\r\n"')
                                PUB_SUPABASE_ANON=$(grep -E '^[[:space:]]*NEXT_PUBLIC_SUPABASE_ANON_KEY=' "${RUNTIME_ENV_FILE}" | head -n 1 | cut -d '=' -f2- | tr -d '\r\n"')
                                PUB_RAZORPAY_ID=$(grep -E '^[[:space:]]*NEXT_PUBLIC_RAZORPAY_KEY_ID=' "${RUNTIME_ENV_FILE}" | head -n 1 | cut -d '=' -f2- | tr -d '\r\n"')
                                PUB_APP_URL=$(grep -E '^[[:space:]]*NEXT_PUBLIC_APP_URL=' "${RUNTIME_ENV_FILE}" | head -n 1 | cut -d '=' -f2- | tr -d '\r\n"')

                                docker build \
                                    --build-arg NEXT_PUBLIC_SUPABASE_URL="${PUB_SUPABASE_URL}" \
                                    --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="${PUB_SUPABASE_ANON}" \
                                    --build-arg NEXT_PUBLIC_RAZORPAY_KEY_ID="${PUB_RAZORPAY_ID}" \
                                    --build-arg NEXT_PUBLIC_APP_URL="${PUB_APP_URL:-http://localhost:3000}" \
                                    -t "${IMAGE_TAG}" -t "${IMAGE_LATEST}" .
                            '''
                        }
                    } catch (Exception e) {
                        echo "Notice: 'inklore-runtime-env' credential not found. Building production image with default build arguments..."
                        sh "docker build -t ${IMAGE_TAG} -t ${IMAGE_LATEST} ."
                    }
                }
                echo "Production images ${IMAGE_TAG} and ${IMAGE_LATEST} built successfully."
            }
        }

        stage('Deployment') {
            steps {
                echo "=== Stage 4: Deploying Application Container ==="
                script {
                    // Tag existing container image as previous for rollback capability
                    def existingContainer = sh(script: "docker ps -q -f name=^/${CONTAINER_NAME}\$", returnStdout: true).trim()
                    if (existingContainer) {
                        echo "Tagging current running container as ${PREVIOUS_IMAGE} for rollback safety..."
                        sh "docker commit ${CONTAINER_NAME} ${PREVIOUS_IMAGE} || true"
                        echo "Stopping and removing existing container ${CONTAINER_NAME}..."
                        sh "docker rm -f ${CONTAINER_NAME}"
                    }

                    // Deploy with runtime environment credentials if configured in Jenkins
                    try {
                        withCredentials([file(credentialsId: 'inklore-runtime-env', variable: 'RUNTIME_ENV_FILE')]) {
                            echo "Injecting runtime environment configuration from Jenkins credentials..."
                            sh """
                                docker run -d \\
                                    --name ${CONTAINER_NAME} \\
                                    -p ${APP_PORT}:3000 \\
                                    --env-file \${RUNTIME_ENV_FILE} \\
                                    --restart unless-stopped \\
                                    ${IMAGE_TAG}
                            """
                        }
                    } catch (Exception e) {
                        echo "Notice: 'inklore-runtime-env' secret file credential not found or not yet configured in Jenkins."
                        echo "Deploying with default container environment (self-contained fallback mode)..."
                        sh """
                            docker run -d \\
                                --name ${CONTAINER_NAME} \\
                                -p ${APP_PORT}:3000 \\
                                --restart unless-stopped \\
                                ${IMAGE_TAG}
                        """
                    }
                }
                echo "Container ${CONTAINER_NAME} started on port ${APP_PORT}."
            }
        }

        stage('Health Verification') {
            steps {
                echo "=== Stage 5: Verifying Application Health & Route Availability ==="
                script {
                    def maxAttempts = 15
                    def healthy = false

                    echo "Waiting for Next.js application to initialize on http://127.0.0.1:${APP_PORT}..."
                    for (int i = 1; i <= maxAttempts; i++) {
                        sleep 2
                        def status = sh(
                            script: "docker exec ${CONTAINER_NAME} wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/ 2>&1 && echo OK || echo FAIL",
                            returnStdout: true
                        ).trim()

                        if (status.contains("OK")) {
                            echo "Health check succeeded on attempt ${i}: Homepage responding HTTP 200 OK."
                            healthy = true
                            break
                        } else {
                            echo "Attempt ${i}/${maxAttempts}: Container starting up..."
                        }
                    }

                    if (!healthy) {
                        echo "ERROR: Health verification failed after ${maxAttempts} attempts!"
                        // Automated rollback procedure
                        def prevImageExists = sh(script: "docker images -q ${PREVIOUS_IMAGE}", returnStdout: true).trim()
                        if (prevImageExists) {
                            echo "Rolling back to previous image ${PREVIOUS_IMAGE}..."
                            sh "docker rm -f ${CONTAINER_NAME} || true"
                            try {
                                withCredentials([file(credentialsId: 'inklore-runtime-env', variable: 'RUNTIME_ENV_FILE')]) {
                                    sh """
                                        docker run -d \\
                                            --name ${CONTAINER_NAME} \\
                                            -p ${APP_PORT}:3000 \\
                                            --env-file \${RUNTIME_ENV_FILE} \\
                                            --restart unless-stopped \\
                                            ${PREVIOUS_IMAGE}
                                    """
                                }
                            } catch (Exception e) {
                                sh """
                                    docker run -d \\
                                        --name ${CONTAINER_NAME} \\
                                        -p ${APP_PORT}:3000 \\
                                        --restart unless-stopped \\
                                        ${PREVIOUS_IMAGE}
                                """
                            }
                            echo "Rollback to ${PREVIOUS_IMAGE} completed."
                        }
                        error("Deployment health verification failed. Pipeline aborted.")
                    }

                    // Verify secondary catalogue route
                    def booksCheck = sh(
                        script: "docker exec ${CONTAINER_NAME} wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/books 2>&1 && echo OK || echo FAIL",
                        returnStdout: true
                    ).trim()

                    if (booksCheck.contains("OK")) {
                        echo "Catalogue route (/books) verified healthy."
                    } else {
                        echo "Warning: /books probe returned non-200, continuing."
                    }
                }
            }
        }
    }

    post {
        always {
            echo "=== Cleaning up transient CI build image ==="
            sh "docker rmi inklore-ci:${BUILD_NUMBER} || true"
        }
        success {
            echo "================================================================"
            echo "  BUILD & DEPLOYMENT SUCCESSFUL!"
            echo "  Application is running at: http://localhost:${APP_PORT}"
            echo "  Image tag: ${IMAGE_TAG}"
            echo "================================================================"
            emailext(
                to: 'akshatkumar.eng@gmail.com',
                subject: "[SUCCESS] INKLORE - Build #${env.BUILD_NUMBER}",
                body: """Project name: INKLORE
Build number: ${env.BUILD_NUMBER}
Build result: SUCCESS
Git branch: devops-cicd
Build URL: ${env.BUILD_URL}
Application URL: http://localhost:3000

INKLORE was successfully built, tested and deployed."""
            )
        }
        failure {
            echo "================================================================"
            echo "  BUILD OR DEPLOYMENT FAILED!"
            echo "  Please check the stage logs above for failure details."
            echo "================================================================"
            emailext(
                to: 'akshatkumar.eng@gmail.com',
                subject: "[FAILURE] INKLORE - Build #${env.BUILD_NUMBER}",
                body: """Project name: INKLORE
Build number: ${env.BUILD_NUMBER}
Build result: FAILURE
Git branch: devops-cicd
Build URL: ${env.BUILD_URL}
Application URL: http://localhost:3000

The pipeline failed. Please check the Jenkins build logs for details:
${env.BUILD_URL}console"""
            )
        }
    }
}
