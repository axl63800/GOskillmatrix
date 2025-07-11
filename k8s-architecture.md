# Architecture Kubernetes pour le projet Matrice de Compétences

## 1. Vue d’ensemble

L’application est composée de :
- Un backend API (Go)
- Un frontend web (React/TypeScript)
- Une base de données (SQLite ou préférablement PostgreSQL pour la production)

## 2. Composants Kubernetes

### 2.1 Namespace
Créer un namespace dédié, par exemple `skillmatrix`.

### 2.2 Backend API
- **Deployment** : déploie le conteneur Go (API REST)
- **Service** : expose l’API en interne (ClusterIP)
- **ConfigMap/Secret** : pour les variables d’environnement (DB, JWT secret, etc.)

### 2.3 Frontend
- **Deployment** : déploie le conteneur React (build statique servi par nginx ou autre)
- **Service** : expose le frontend en interne (ClusterIP)

### 2.4 Base de données
- **StatefulSet** ou **Deployment** : pour PostgreSQL (éviter SQLite en prod)
- **PersistentVolumeClaim** : stockage persistant des données
- **Service** : accès interne à la base

### 2.5 Ingress
- **Ingress** : route le trafic HTTP(S) vers le frontend et l’API

---

## 3. Exemple de fichiers de ressources Kubernetes

### 3.1 Namespace

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: skillmatrix
```

### 3.2 Backend Deployment & Service

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: skillmatrix
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
        - name: backend
          image: your-dockerhub/skillmatrix-backend:latest
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: backend-config
            - secretRef:
                name: backend-secrets
---
apiVersion: v1
kind: Service
metadata:
  name: backend
  namespace: skillmatrix
spec:
  selector:
    app: backend
  ports:
    - protocol: TCP
      port: 8080
      targetPort: 8080
```

### 3.3 Frontend Deployment & Service

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: skillmatrix
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
        - name: frontend
          image: your-dockerhub/skillmatrix-frontend:latest
          ports:
            - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: frontend
  namespace: skillmatrix
spec:
  selector:
    app: frontend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
```

### 3.4 PostgreSQL StatefulSet & Service

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: skillmatrix
spec:
  serviceName: "postgres"
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:15
          ports:
            - containerPort: 5432
          envFrom:
            - secretRef:
                name: postgres-secrets
          volumeMounts:
            - name: postgres-data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: postgres-data
      spec:
        accessModes: [ "ReadWriteOnce" ]
        resources:
          requests:
            storage: 10Gi
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
  namespace: skillmatrix
spec:
  selector:
    app: postgres
  ports:
    - protocol: TCP
      port: 5432
      targetPort: 5432
```

### 3.5 Ingress

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: skillmatrix-ingress
  namespace: skillmatrix
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
    - host: skillmatrix.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: frontend
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: backend
                port:
                  number: 8080
```

---

## 4. Sécurité & bonnes pratiques

- Utiliser des **Secrets** pour les mots de passe et clés sensibles.
- Utiliser des **ConfigMaps** pour la configuration non sensible.
- Limiter les accès réseau entre les pods (NetworkPolicy).
- Mettre en place des probes (readiness/liveness) sur les containers.
- Utiliser un stockage persistant pour la base de données.

---

## 5. CI/CD

- Construire et pousser les images Docker du backend et du frontend.
- Déployer automatiquement sur le cluster Kubernetes via un pipeline CI/CD.

---

## 6. Monitoring & logs

- Ajouter Prometheus/Grafana pour la supervision.
- Utiliser un système de logs centralisé (ELK, Loki…).

---

**Cette architecture est un point de départ et doit être adaptée selon vos contraintes de sécurité, de scalabilité et