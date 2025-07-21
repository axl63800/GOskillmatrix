# Matrice des Permissions - Skill Matrix

## Rôles Définis

### 1. **ADMIN** 
- **Accès complet** : Peut tout faire dans l'application
- **Gestion des utilisateurs** : Peut créer, modifier, supprimer des utilisateurs et changer leurs rôles
- **Toutes les permissions** : Hérite de tous les droits des autres rôles

### 2. **SKILL_MANAGER**
- **Gestion des compétences** : Peut créer, modifier, supprimer des compétences
- **Gestion des jobs** : Peut créer, modifier, supprimer des jobs et leurs compétences requises
- **Gestion des équipes** : Peut créer, modifier, supprimer des équipes et leurs membres
- **Rapports** : Peut consulter les analyses de gaps de compétences

### 3. **TEAM_MANAGER**
- **Gestion des équipes** : Peut créer, modifier, supprimer des équipes et leurs membres
- **Rapports** : Peut consulter les analyses de gaps de compétences
- **Accès limité** : Ne peut pas gérer les compétences ou les jobs

### 4. **JOB_MANAGER**
- **Gestion des jobs** : Peut créer, modifier, supprimer des jobs et leurs compétences requises
- **Rapports** : Peut consulter les analyses de gaps de compétences
- **Accès limité** : Ne peut pas gérer les compétences ou les équipes

### 5. **USER**
- **Profil personnel** : Peut gérer ses propres compétences et consulter son profil
- **Lecture seule** : Peut consulter les informations mais ne peut pas les modifier
- **Accès minimal** : Aucun droit d'administration

## Matrice des Permissions

| Fonctionnalité | ADMIN | SKILL_MANAGER | TEAM_MANAGER | JOB_MANAGER | USER |
|---|---|---|---|---|---|
| **Dashboard** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Gestion des compétences** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Gestion des équipes** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Gestion des jobs** | ✅ | ✅ | ❌ | ✅ | ❌ |
| **Analyse des gaps** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Profil personnel** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Gestion des utilisateurs** | ✅ | ❌ | ❌ | ❌ | ❌ |

## Permissions Détaillées par Rôle

### ADMIN
- ✅ Manage Users
- ✅ Manage Jobs  
- ✅ Manage Skills
- ✅ Manage Teams
- ✅ View Reports

### SKILL_MANAGER
- ✅ Manage Jobs
- ✅ Manage Skills
- ✅ Manage Teams
- ✅ View Reports

### TEAM_MANAGER
- ✅ Manage Teams
- ✅ View Reports

### JOB_MANAGER
- ✅ Manage Jobs
- ✅ View Reports

### USER
- ✅ View Data
- ✅ Manage Own Profile

## Actions Spécifiques

### Skills Management
- **Créer une compétence** : ADMIN, SKILL_MANAGER
- **Modifier une compétence** : ADMIN, SKILL_MANAGER  
- **Supprimer une compétence** : ADMIN, SKILL_MANAGER
- **Voir les compétences** : ADMIN, SKILL_MANAGER (gestion), autres (lecture seule)

### Teams Management
- **Créer une équipe** : ADMIN, SKILL_MANAGER, TEAM_MANAGER
- **Modifier une équipe** : ADMIN, SKILL_MANAGER, TEAM_MANAGER
- **Supprimer une équipe** : ADMIN, SKILL_MANAGER, TEAM_MANAGER
- **Assigner des membres** : ADMIN, SKILL_MANAGER, TEAM_MANAGER
- **Voir les équipes** : Tous les rôles (avec restrictions d'édition)

### Jobs Management
- **Créer un job** : ADMIN, SKILL_MANAGER, JOB_MANAGER
- **Modifier un job** : ADMIN, SKILL_MANAGER, JOB_MANAGER
- **Supprimer un job** : ADMIN, SKILL_MANAGER, JOB_MANAGER
- **Gérer les compétences de job** : ADMIN, SKILL_MANAGER, JOB_MANAGER
- **Voir les jobs** : Tous les rôles (avec restrictions d'édition)

### User Management
- **Créer un utilisateur** : ADMIN
- **Modifier un utilisateur** : ADMIN
- **Supprimer un utilisateur** : ADMIN
- **Changer les rôles** : ADMIN
- **Voir les utilisateurs** : ADMIN

## Navigation Conditionnelle

### Menu Principal
- **Dashboard** : Visible pour tous
- **Teams** : Visible pour ADMIN, SKILL_MANAGER, TEAM_MANAGER
- **Skills** : Visible pour ADMIN, SKILL_MANAGER
- **Jobs** : Visible pour ADMIN, SKILL_MANAGER, JOB_MANAGER
- **Skill Gap Analysis** : Visible pour ADMIN, SKILL_MANAGER, TEAM_MANAGER, JOB_MANAGER
- **My Profile** : Visible pour tous
- **User Management** : Visible pour ADMIN uniquement

### Boutons et Actions
- **Boutons d'ajout** : Masqués si l'utilisateur n'a pas les permissions
- **Boutons d'édition** : Masqués si l'utilisateur n'a pas les permissions
- **Boutons de suppression** : Masqués si l'utilisateur n'a pas les permissions
- **Messages informatifs** : Affichés pour expliquer les restrictions

## Sécurité Backend

### Authentification
- **JWT Token** : Requis pour toutes les API protégées
- **Validation des tokens** : Vérification automatique
- **Expiration** : Gestion des tokens expirés

### Autorisation
- **Middleware de rôles** : Vérification automatique des permissions
- **Endpoints protégés** : Tous les endpoints de modification
- **Logs de sécurité** : Enregistrement des tentatives d'accès

### Endpoints Protégés
```
POST /skills     -> ADMIN, SKILL_MANAGER
PUT /skills/:id  -> ADMIN, SKILL_MANAGER
DELETE /skills/:id -> ADMIN, SKILL_MANAGER

POST /teams     -> ADMIN, SKILL_MANAGER, TEAM_MANAGER
PUT /teams/:id  -> ADMIN, SKILL_MANAGER, TEAM_MANAGER
DELETE /teams/:id -> ADMIN, SKILL_MANAGER, TEAM_MANAGER

POST /jobs     -> ADMIN, SKILL_MANAGER, JOB_MANAGER
PUT /jobs/:id  -> ADMIN, SKILL_MANAGER, JOB_MANAGER
DELETE /jobs/:id -> ADMIN, SKILL_MANAGER, JOB_MANAGER

POST /users     -> ADMIN
PUT /users/:id  -> ADMIN
DELETE /users/:id -> ADMIN
```

## Comptes de Test

### Administrateur
- **Email** : admin@example.com
- **Mot de passe** : password123
- **Rôle** : ADMIN

### Gestionnaire de Compétences
- **Email** : skillmanager@example.com
- **Mot de passe** : password123
- **Rôle** : SKILL_MANAGER

### Gestionnaire d'Équipe
- **Email** : teammanager@example.com
- **Mot de passe** : password123
- **Rôle** : TEAM_MANAGER

### Gestionnaire de Jobs
- **Email** : jobmanager@example.com
- **Mot de passe** : password123
- **Rôle** : JOB_MANAGER

### Utilisateur Standard
- **Email** : user@example.com
- **Mot de passe** : password123
- **Rôle** : USER

## Notes d'Implémentation

1. **Interface Adaptive** : L'interface s'adapte automatiquement aux permissions de l'utilisateur
2. **Messages d'Information** : Des messages explicatifs sont affichés quand les actions sont restreintes
3. **Sécurité Frontend + Backend** : Double validation côté client et serveur
4. **Extensibilité** : Architecture permettant d'ajouter facilement de nouveaux rôles
5. **Audit** : Logs des actions pour traçabilité

## Mise à Jour des Permissions

Pour ajouter un nouveau rôle :
1. Ajouter le rôle dans `backend/models/user.go`
2. Mettre à jour `frontend/services/permission.service.ts`
3. Ajouter les permissions dans `updatePermissions()`
4. Mettre à jour les middlewares backend
5. Adapter l'interface utilisateur

Cette matrice assure une sécurité granulaire et une expérience utilisateur optimale selon les responsabilités de chaque rôle.
