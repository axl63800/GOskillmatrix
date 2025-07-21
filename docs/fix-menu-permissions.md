# 🔧 Guide de Test - Menu de Gauche et Permissions

## Problème Identifié
Le menu de gauche n'affiche pas correctement les éléments suite à la modification des rôles.

## ✅ Solutions Appliquées

### 1. **Template Réactif**
- ✅ Remplacement des méthodes directes par des observables
- ✅ Utilisation du pipe `async` pour la réactivité automatique
- ✅ Menus qui se mettent à jour en temps réel

### 2. **Debug et Logs**
- ✅ Composant de debug visible en haut à droite
- ✅ Logs détaillés dans la console du navigateur
- ✅ Affichage des permissions en temps réel

### 3. **Service Amélioré**
- ✅ Initialisation correcte des permissions au démarrage
- ✅ Mise à jour automatique lors des changements d'utilisateur
- ✅ Méthode de rafraîchissement des permissions

## 🧪 Comment Tester

### Étape 1: Ouvrir l'Application
1. Aller sur http://localhost:4200
2. Observer le composant de debug en haut à droite (quand connecté)

### Étape 2: Créer un Utilisateur de Test
1. Cliquer sur "Create account"
2. Créer avec :
   - Email: test@exemple.com
   - Password: password123
   - Name: Test User

### Étape 3: Vérifier les Permissions Initiales
1. Se connecter avec l'utilisateur de test
2. **Vérifier dans le menu de gauche** :
   - ✅ Dashboard (visible)
   - ✅ My Profile (visible)
   - ❌ Teams (caché)
   - ❌ Skills (caché)
   - ❌ Jobs (caché)
   - ❌ Skill Gap Analysis (caché)
   - ❌ User Management (caché)

3. **Vérifier le composant de debug** :
   - Affiche les rôles : ["USER"]
   - Affiche les permissions : toutes à `false` sauf basic

### Étape 4: Promouvoir l'Utilisateur
1. Se déconnecter
2. Se connecter avec un compte admin
3. Aller dans "User Management"
4. Promouvoir test@exemple.com

### Étape 5: Tester la Mise à Jour Dynamique
1. Se déconnecter
2. Se reconnecter avec test@exemple.com
3. **Vérifier que TOUS les menus sont maintenant visibles** :
   - ✅ Dashboard
   - ✅ Teams
   - ✅ Skills
   - ✅ Jobs
   - ✅ Skill Gap Analysis
   - ✅ My Profile
   - ✅ User Management

4. **Vérifier le composant de debug** :
   - Affiche les rôles : ["ADMIN", "SKILL_MANAGER", "TEAM_MANAGER", "JOB_MANAGER", "USER"]
   - Affiche les permissions : toutes à `true`

## 🔍 Debug et Vérification

### Console du Navigateur (F12)
Vous devriez voir des logs comme :
```
PermissionService: Initializing with current user roles: ["USER"]
PermissionService: updatePermissions called with roles: ["USER"]
PermissionService: Computed permissions: {canManageTeams: false, ...}
AppComponent: Permissions updated: {canManageTeams: false, ...}
```

Après promotion :
```
AuthService: Refreshing current user from API
PermissionService: User changed: {email: "test@exemple.com", roles: ["ADMIN", ...]}
PermissionService: updatePermissions called with roles: ["ADMIN", "SKILL_MANAGER", ...]
AppComponent: Permissions updated: {canManageTeams: true, ...}
```

### Composant de Debug
Le composant en haut à droite affiche en temps réel :
- **User:** email de l'utilisateur
- **Roles:** liste des rôles
- **Permissions:** état de chaque permission
- **Bouton "Refresh Permissions"** pour forcer une mise à jour

## 🐛 Résolution de Problèmes

### Les menus ne s'affichent toujours pas ?
1. Ouvrir la console (F12)
2. Vérifier les logs de permissions
3. Cliquer sur "Refresh Permissions" dans le debug
4. Rafraîchir la page si nécessaire

### Permissions incorrectes ?
1. Vérifier que l'API `/auth/me` retourne tous les rôles
2. Exécuter le script `test-menu-permissions.ps1`
3. Vérifier que la promotion a bien fonctionné

### Template qui ne se met pas à jour ?
1. S'assurer que `(permissionService.permissions$ | async)?.canManageTeams` est utilisé
2. Vérifier que CommonModule inclut AsyncPipe
3. Forcer une détection de changement avec le bouton debug

## 📋 Checklist de Validation

- [ ] Composant de debug visible quand connecté
- [ ] Logs dans la console du navigateur
- [ ] Menus cachés pour utilisateur normal
- [ ] Promotion fonctionne via User Management
- [ ] Tous les menus visibles après promotion
- [ ] Aucune erreur 403 lors de l'accès aux fonctionnalités
- [ ] Permissions mises à jour sans reconnexion
