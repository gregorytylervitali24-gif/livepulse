#!/bin/bash
set -e

echo "=== 1. Applying PersistentVolumes and PersistentVolumeClaims ==="
kubectl apply -f pv.yaml
kubectl apply -f pvc.yaml
kubectl apply -f mysql-pvc.yaml

echo "=== 2. Applying MySQL ConfigMap ==="
kubectl apply -f mysql-configmap.yaml

echo "=== 3. Deploying Infrastructure (Jenkins, Nexus, MySQL) ==="
kubectl apply -f jenkins-deployment.yaml
kubectl apply -f nexus-deployment.yaml
kubectl apply -f mysql-deployment.yaml

echo "=== 4. Deploying LivePulse Webapp & Service ==="
kubectl apply -f webapp-deployment.yaml
kubectl apply -f service.yaml

echo "=== 5. Verifying Cluster Status ==="
kubectl get pv,pvc
kubectl get deployments
kubectl get pods
kubectl get svc
