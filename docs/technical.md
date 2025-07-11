# Skill Matrix - Documentation Technique

## 1. Architecture du Projet

### 1.1 Vue d'ensemble
Le projet Skill Matrix est une application web permettant de gérer les compétences des collaborateurs. Il est composé de :
- Un backend en Go avec Gin et GORM
- Un frontend en React/TypeScript avec Material-UI
- Une base de données PostgreSQL
- Un déploiement sur Kubernetes

### 1.2 Structure du Projet
```
skillmatrix/
├── backend/
│   ├── config/
│   ├── handlers/
│   ├── middleware/
│   ├── models/
│   └── utils/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   └── types/
└── k8s/
```

## 2. Backend (Go)

### 2.1 Configuration
- Framework : Gin
- ORM : GORM
- Base de données : PostgreSQL
- Authentication : JWT

### 2.2 Modèles de données
```go
User {
    ID        uint
    Name      string
    Email     string
    Password  string
    Role      Role
    TeamID    *uint
    JobID     *uint
}

Skill {
    ID          uint
    Name        string
    Description string
}

Job {
    ID          uint
    Name        string
    Description string
    Skills      []JobSkill
}

Team {
    ID            uint
    Name          string
    ManagerID     uint
    Members       []User
    RequiredSkills []TeamSkill
}
```

### 2.3 API Endpoints

#### Authentication
- POST /api/auth/login
- POST /api/auth/register
- POST /api/auth/refresh

#### Skills
- GET /api/skills
- POST /api/skills
- PUT /api/skills/:id
- DELETE /api/skills/:id

#### Jobs
- GET /api/jobs
- POST /api/jobs
- PUT /api/jobs/:id
- DELETE /api/jobs/:id

#### Teams
- GET /api/teams
- POST /api/teams
- PUT /api/teams/:id
- DELETE /api/teams/:id

#### User Skills
- GET /api/user-skills/me
- PUT /api/user-skills/me/:skillId
- GET /api/user-skills/gaps

## 3. Frontend (React/TypeScript)

### 3.1 Configuration
- Framework : React 18
- Language : TypeScript
- UI Library : Material-UI
- State Management : Context API
- Router : React Router

### 3.2 Structure des composants

#### Pages principales
- AuthPage : Login et inscription
- Dashboard : Vue d'ensemble
- SkillsManagement : Gestion des compétences
- TeamsManagement : Gestion des équipes
- UserProfile : Profil utilisateur

#### Composants réutilisables
- Layout : Structure commune de l'application
- SkillRadarChart : Visualisation des compétences
- SkillForm : Formulaire de compétences
- TeamForm : Formulaire d'équipe

### 3.3 Contextes
- AuthContext : Gestion de l'authentification
- Types principaux définis dans types.ts

## 4. Déploiement

### 4.1 Kubernetes
- Namespace dédié
- Deployments pour backend et frontend
- StatefulSet pour PostgreSQL
- Services et Ingress
- ConfigMaps et Secrets

### 4.2 CI/CD (GitHub Actions)
- Tests automatisés
- Build des images Docker
- Déploiement automatique

## 5. Sécurité

### 5.1 Authentication
- JWT avec expiration
- Refresh tokens
- Validation des entrées

### 5.2 Autorisations
- Rôles : ADMIN, SKILL_MANAGER, TEAM_MANAGER, USER
- Middleware de validation des droits

## 6. Maintenance

### 6.1 Monitoring
- Prometheus/Grafana pour les métriques
- ELK/Loki pour les logs
- Healthchecks

### 6.2 Backup
- Sauvegarde quotidienne de la base de données
- Rétention sur 30 jours

## 7. Guide de développement

### 7.1 Installation locale
```bash
# Backend
cd backend
go mod download
go run main.go

# Frontend
cd frontend
npm install
npm start
```

### 7.2 Tests
```bash
# Backend
go test ./...

# Frontend
npm test
```

### 7.3 Build
```bash
# Backend
docker build -t skillmatrix-backend ./backend

# Frontend
docker build -t skillmatrix-frontend ./frontend
```

## 8. API Documentation

### 8.1 Authentication
```javascript
// Login
POST /api/auth/login
{
    "email": "user@example.com",
    "password": "password123"
}

// Response
{
    "token": "jwt.token.here",
    "user": {
        "id": 1,
        "name": "John Doe",
        "email": "user@example.com",
        "role": "USER"
    }
}
```

### 8.2 Skill Management
```javascript
// Create Skill
POST /api/skills
{
    "name": "Go Programming",
    "description": "Backend development with Go"
}

// Update User Skill
PUT /api/user-skills/me/1
{
    "level": 4,
    "interest": 5
}
```

## 9. Bonnes pratiques

### 9.1 Code
- Utilisation de linters (golangci-lint, eslint)
- Tests unitaires et d'intégration
- Documentation des fonctions
- Gestion des erreurs

### 9.2 Git
- Branches features/
- Pull requests
- Tests automatisés
- Code review

### 9.3 Sécurité
- Validation des entrées
- Protection CSRF
- Rate limiting
- Audit logging

## 10. Troubleshooting

### 10.1 Problèmes courants
- JWT invalide : vérifier l'expiration et le secret
- Erreurs CORS : vérifier la configuration
- Problèmes de base de données : vérifier les connexions

### 10.2 Logs
- Backend : /var/log/skillmatrix/backend.log
- Frontend : Console navigateur
- Kubernetes : kubectl logs
