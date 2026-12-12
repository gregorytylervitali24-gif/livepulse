# LivePulse — Kubernetes & CI/CD Deployment

End-to-end containerized Spring Boot + MySQL application deployed on Kubernetes (Minikube) with Jenkins CI/CD and Nexus artifact repository integration.

## Architecture & Components
- **Application (`livepulse-webapp`):** Spring Boot + MySQL webapp (`eclipse-temurin:21-jdk`) exposed via NodePort `30088`.
- **Database (`mysql-deployment`):** MySQL 8.0 backed by `mysql-pvc` (`1Gi`) and configured via `mysql-configmap`, exposed internally via headless `mysql-service` (`3306`).
- **Storage (`livepulse-pv` / `livepulse-pvc`):** Persistent storage (`1Gi`, `ReadWriteOnce`) for shared application/build data.
- **CI/CD & Artifacts:** Jenkins (`NodePort 30080`) using `Jenkinsfile` and Sonatype Nexus (`NodePort 30081`).

## Repository Structure
- `backend/` — Spring Boot REST application & Maven build configuration
- `frontend/` — Frontend assets
- `k8s/` — Kubernetes manifests (`pv.yaml`, `pvc.yaml`, `mysql-pvc.yaml`, `mysql-configmap.yaml`, `jenkins-deployment.yaml`, `nexus-deployment.yaml`, `mysql-deployment.yaml`, `webapp-deployment.yaml`, `service.yaml`) and automated `deploy.sh`
- `Jenkinsfile` — Declarative CI/CD pipeline

## Quick Start
```bash
cd k8s
chmod +x deploy.sh
./deploy.sh
