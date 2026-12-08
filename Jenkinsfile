pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build JAR') {
            steps {
                dir('backend') {
                    sh 'chmod +x mvnw && ./mvnw clean package -DskipTests'
                    sh 'ls -lh target/*.jar'
                }
            }
        }
        stage('Push to Nexus') {
            steps {
                dir('backend') {
                    sh './mvnw deploy:deploy-file -DgroupId=com.example -DartifactId=livepulse-backend -Dversion=1.0.0 -Dpackaging=jar -Dfile=$(ls target/*.jar | grep -v original | head -n 1) -DrepositoryId=nexus -Durl=http://nexus-service:8081/repository/maven-releases/ -s ../settings.xml'
                }
            }
        }
    }
}
