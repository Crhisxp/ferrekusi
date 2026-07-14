pipeline {
    agent any

    environment {
        NODE_ENV = 'test'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Run Lints') {
            steps {
                sh 'npm run lint --workspaces --if-present'
            }
        }

        stage('Run Tests & Coverage Gate') {
            steps {
                // Ejecuta la suite de Vitest con verificación de cobertura bloqueante del 95%
                // Si la cobertura cae por debajo del 95%, Vitest retorna un código de salida no cero, fallando el pipeline.
                sh 'npm run test:coverage -w apps/backend'
            }
        }

        stage('Security Gate (SAST)') {
            steps {
                echo 'Executing Semgrep security scan...'
                // Ejecuta Semgrep buscando vulnerabilidades. Retorna código de error si encuentra fallos críticos.
                sh 'semgrep scan --config auto --error'
            }
        }

        stage('Security Gate (SCA)') {
            steps {
                echo 'Executing OWASP Dependency-Check...'
                // Escanea dependencias de terceros y falla si hay vulnerabilidades de severidad High/Critical (CVSS >= 7.0)
                sh 'dependency-check --project "FerreKusi" --scan . --failOnCVSS 7 --format HTML --format JSON'
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        success {
            echo 'Pipeline completed successfully. Quality gates passed and code is verified.'
        }
        failure {
            echo 'Pipeline failed. Verify logs for test failures, coverage below 95%, lint errors, or security vulnerabilities.'
        }
    }
}
