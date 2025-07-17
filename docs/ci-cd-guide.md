# CI/CD Pipeline Documentation

## Overview

Cette pipeline CI/CD complète supporte le déploiement automatisé de l'application Skill Matrix avec :
- Backend Go avec base de données PostgreSQL
- Frontend React
- Frontend Angular
- Déploiement Kubernetes

## Structure des Workflows

### 1. Workflows Principaux

#### `ci-cd.yml` - Pipeline Principal
- **Triggers** : Push sur `main`/`develop`, Pull Requests
- **Fonctionnalités** :
  - Build et test backend Go
  - Build et test frontend React
  - Build et test frontend Angular
  - Build des images Docker
  - Déploiement staging/production
  - Scans de sécurité

#### `deploy.yml` - Déploiement Orchestré
- **Triggers** : Push sur branches principales, déclenchement manuel
- **Fonctionnalités** :
  - Détection intelligente des changements
  - Déploiement conditionnel des composants
  - Déploiement Kubernetes orchestré
  - Notifications de statut

### 2. Workflows Spécialisés

#### `backend.yml` - Backend CI/CD
- **Triggers** : Changements dans `backend/`
- **Fonctionnalités** :
  - Tests Go avec base PostgreSQL
  - Linting avec golangci-lint
  - Build d'artefacts binaires
  - Scan de sécurité (Gosec, Snyk)
  - Build et push d'images Docker

#### `frontend-react.yml` - Frontend React CI/CD
- **Triggers** : Changements dans `frontend/`
- **Fonctionnalités** :
  - Tests unitaires React/TypeScript
  - Linting ESLint
  - Build de production
  - Coverage de code
  - Images Docker optimisées

#### `frontend-angular.yml` - Frontend Angular CI/CD
- **Triggers** : Changements dans `frontend_angular/`
- **Fonctionnalités** :
  - Tests unitaires Angular
  - Linting Angular
  - Build AOT de production
  - Coverage de code
  - Images Docker avec nginx

#### `validate.yml` - Validation Pipeline
- **Triggers** : Manuel, programmé (lundi 2h)
- **Fonctionnalités** :
  - Validation syntax YAML workflows
  - Test builds Docker
  - Validation manifests Kubernetes
  - Simulation de déploiement

## Configuration Requise

### Secrets GitHub

```yaml
# Obligatoires
GITHUB_TOKEN              # Auto-fourni par GitHub
KUBE_CONFIG_STAGING        # Config kubectl pour staging
KUBE_CONFIG_PRODUCTION     # Config kubectl pour production

# Optionnels
SNYK_TOKEN                 # Pour scans sécurité Snyk
```

### Variables d'Environnement

```yaml
# Versions
GO_VERSION: '1.21'
NODE_VERSION: '18'

# Registry
REGISTRY: ghcr.io
BACKEND_IMAGE_NAME: ${{ github.repository }}/backend
REACT_IMAGE_NAME: ${{ github.repository }}/frontend-react
ANGULAR_IMAGE_NAME: ${{ github.repository }}/frontend-angular
```

## Stratégie de Branches

### `main` - Production
- **Auto-déploiement** : Production
- **Protections** : 
  - Pull Request requis
  - Reviews requis
  - Checks CI/CD passants

### `develop` - Staging
- **Auto-déploiement** : Staging
- **Tests** : Complets avec intégration

### Feature branches
- **Tests** : Unitaires et linting uniquement
- **Pas de déploiement** automatique

## Déploiements

### Environnements

#### Staging (`develop`)
- **URL** : https://staging.skillmatrix.example.com
- **Base de données** : PostgreSQL staging
- **Resources** : Limitées

#### Production (`main`)
- **URL** : https://skillmatrix.example.com
- **Base de données** : PostgreSQL production
- **Resources** : Complètes
- **Backup** : Automatique

### Rollback

```bash
# Rollback backend
kubectl rollout undo deployment/backend

# Rollback frontend React
kubectl rollout undo deployment/frontend-react

# Rollback frontend Angular
kubectl rollout undo deployment/frontend-angular
```

## Monitoring et Alertes

### Health Checks
- **Backend** : `/health` endpoint
- **Frontend** : Root path `/`
- **Base de données** : Readiness/Liveness probes

### Logs
```bash
# Voir logs backend
kubectl logs -f deployment/backend

# Voir logs frontend
kubectl logs -f deployment/frontend-react
kubectl logs -f deployment/frontend-angular
```

### Métriques
- **Coverage** : Uploadé vers Codecov
- **Security** : Rapports Trivy/Snyk
- **Performance** : Monitoring Kubernetes

## Optimisations

### Build Performance
- **Cache** : Layer Docker, dépendances npm/go
- **Parallelisation** : Jobs indépendants
- **Artefacts** : Réutilisation entre jobs

### Resource Optimization
- **Images** : Multi-stage builds
- **Dependencies** : Cache intelligent
- **Tests** : Parallèles par composant

## Dépannage

### Erreurs Communes

#### Build Failed
```bash
# Vérifier logs
gh run view --log

# Re-run jobs en échec
gh run rerun --failed
```

#### Deployment Failed
```bash
# Vérifier status pods
kubectl get pods
kubectl describe pod <pod-name>

# Vérifier services
kubectl get svc
```

#### Tests Failed
```bash
# Backend tests
cd backend && go test -v ./...

# Frontend React tests  
cd frontend && npm test

# Frontend Angular tests
cd frontend_angular && npm test
```

## Contributing

1. **Créer feature branch** depuis `develop`
2. **Développer** avec tests
3. **Push** déclenche CI
4. **Pull Request** vers `develop`
5. **Review et merge**
6. **Auto-deploy** staging
7. **Merge `develop` → `main`** pour production

## Maintenance

### Weekly Tasks
- **Validation** : Workflow `validate.yml` automatique
- **Updates** : Dépendances sécurité
- **Monitoring** : Métriques et performances

### Monthly Tasks
- **Review** : Configurations et secrets
- **Optimization** : Performance pipeline
- **Documentation** : Mise à jour procédures
