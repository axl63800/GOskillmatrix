# Pipeline CI/CD - Documentation

## Vue d'ensemble

Cette documentation décrit la pipeline CI/CD mise en place pour le projet Skill Matrix. La pipeline est implémentée avec GitHub Actions et couvre le backend (Go), le frontend (React/TypeScript) et l'infrastructure (Kubernetes).

## Structure des workflows

### 1. Backend CI/CD (`backend.yml`)

#### Déclencheurs
- Push sur la branche `main`
- Pull requests vers `main`
- Modifications dans le dossier `backend/`

#### Étapes
1. **Test**
   - Exécution des tests Go
   - Génération de la couverture de code
   - Upload vers Codecov

2. **Security Scan**
   - Analyse avec Gosec
   - Scan des dépendances avec Snyk
   - Vérification des vulnérabilités critiques

3. **Build & Push**
   - Construction de l'image Docker
   - Push vers GitHub Container Registry
   - Tagging avec SHA du commit et `latest`

4. **Deploy Staging**
   - Déploiement sur l'environnement de staging
   - Vérification du rollout
   - Validation automatique du déploiement

5. **Deploy Production**
   - Déploiement sur l'environnement de production
   - Rollback automatique en cas d'échec
   - Monitoring du statut

### 2. Frontend CI/CD (`frontend.yml`)

#### Déclencheurs
- Push sur la branche `main`
- Pull requests vers `main`
- Modifications dans le dossier `frontend/`

#### Étapes
1. **Test**
   - Lint (ESLint)
   - Type checking (TypeScript)
   - Tests unitaires (Jest)
   - Couverture de code

2. **Security Scan**
   - Analyse avec Snyk
   - Vérification des dépendances npm
   - Scan des vulnérabilités

3. **Build & Push**
   - Construction de l'image Docker
   - Optimisation du build
   - Push vers GitHub Container Registry

4. **Deploy Staging**
   - Déploiement sur staging
   - Configuration nginx
   - Vérification santé application

5. **E2E Tests**
   - Tests Cypress sur staging
   - Validation des fonctionnalités critiques
   - Screenshots des erreurs

6. **Deploy Production**
   - Déploiement progressif
   - Validation des métriques
   - Rollback automatisé si nécessaire

### 3. Security Audit (`security-audit.yml`)

#### Déclencheurs
- Planifié (tous les dimanches à minuit)
- Déclenchement manuel possible

#### Composants
1. **Backend Audit**
   - Trivy (scan de vulnérabilités)
   - Nancy (audit des dépendances Go)
   - Upload des résultats SARIF

2. **Frontend Audit**
   - npm audit
   - retire.js
   - Analyse des dépendances

3. **Infrastructure Audit**
   - checkov (analyse Kubernetes)
   - kube-score
   - Validation des best practices

4. **Secrets Scan**
   - GitGuardian
   - trufflehog
   - Détection des secrets exposés

### 4. Dependabot Configuration (`dependabot.yml`)

#### Configurations
1. **Frontend (npm)**
   - Mises à jour hebdomadaires
   - Groupement des PR
   - Review automatique

2. **Backend (go modules)**
   - Mises à jour hebdomadaires
   - Validation des versions
   - Tests automatiques

3. **Actions GitHub**
   - Mises à jour des actions
   - Maintenance continue
   - Sécurité renforcée

4. **Docker**
   - Mises à jour des images de base
   - Scan de sécurité
   - Validation des mises à jour

## Configuration requise

### Secrets GitHub nécessaires
```yaml
SNYK_TOKEN: "Token pour l'analyse Snyk"
KUBE_CONFIG_STAGING: "Configuration kubectl pour staging"
KUBE_CONFIG_PRODUCTION: "Configuration kubectl pour production"
GITGUARDIAN_API_KEY: "Clé API pour GitGuardian"
```

### Variables d'environnement
```yaml
GO_VERSION: "1.20"
NODE_VERSION: "18"
REGISTRY: "ghcr.io"
```

## Sécurité et conformité

### Tests automatisés
- Tests unitaires
- Tests d'intégration
- Tests E2E
- Tests de sécurité

### Analyses de sécurité
- SAST (Static Application Security Testing)
- DAST (Dynamic Application Security Testing)
- SCA (Software Composition Analysis)
- Container scanning

### Validation du déploiement
- Métriques de santé
- Validation des endpoints
- Vérification des logs
- Monitoring des performances

## Maintenance

### Mises à jour automatiques
- Dépendances applicatives
- Images Docker
- Actions GitHub
- Infrastructure

### Rollback
- Détection automatique des échecs
- Restauration rapide
- Notification de l'équipe
- Logs détaillés

## Best Practices

### Sécurité
- Principe du moindre privilège
- Scan continu des vulnérabilités
- Rotation des secrets
- Validation des images

### Performance
- Cache des dépendances
- Build optimisés
- Tests parallélisés
- Déploiement progressif

### Monitoring
- Métriques de déploiement
- Temps de build
- Couverture de code
- Temps de réponse
