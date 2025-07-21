# Guide de test - Permissions dynamiques

## 🧪 Test des permissions en temps réel

### Objectif
Vérifier que les menus et boutons se mettent à jour automatiquement quand un utilisateur est promu, sans nécessité de se reconnecter.

### Prérequis
1. ✅ Backend Go en cours d'exécution (port 8080)
2. ✅ Frontend Angular en cours d'exécution (port 4200)
3. ✅ Utilisateur administrateur existant dans la base de données

### Procédure de test

#### Étape 1 : Créer un utilisateur de test
1. Ouvrir http://localhost:4200
2. Aller sur "Create account"
3. Créer un utilisateur avec :
   - Nom : "Test User"
   - Email : "test@exemple.com"
   - Mot de passe : "password123"

#### Étape 2 : Vérifier les permissions initiales
1. Se connecter avec l'utilisateur de test
2. **Vérifier les menus visibles** :
   - ✅ Dashboard (visible pour tous)
   - ✅ My Profile (visible pour tous)
   - ❌ Teams (caché - nécessite TEAM_MANAGER)
   - ❌ Skills (caché - nécessite SKILL_MANAGER)
   - ❌ Jobs (caché - nécessite JOB_MANAGER)
   - ❌ Skill Gap Analysis (caché - nécessite permissions spéciales)
   - ❌ User Management (caché - nécessite ADMIN)

#### Étape 3 : Se connecter en tant qu'administrateur
1. Se déconnecter
2. Se connecter avec un compte administrateur
3. **Vérifier que tous les menus sont visibles**

#### Étape 4 : Promouvoir l'utilisateur de test
1. Aller dans "User Management"
2. Dans la section "Promote User to Admin"
3. Entrer l'email : "test@exemple.com"
4. Cliquer sur "Promote to Admin"
5. **Vérifier le message de succès**

#### Étape 5 : Tester les permissions en temps réel
1. Se déconnecter
2. Se connecter avec "test@exemple.com"
3. **Vérifier que TOUS les menus sont maintenant visibles** :
   - ✅ Dashboard
   - ✅ Teams
   - ✅ Skills  
   - ✅ Jobs
   - ✅ Skill Gap Analysis
   - ✅ My Profile
   - ✅ User Management

#### Étape 6 : Tester les fonctionnalités
1. Cliquer sur chaque menu pour s'assurer que l'accès fonctionne
2. Vérifier les boutons d'action (Add, Edit, Delete) dans chaque section
3. **Aucune erreur de permission ne doit apparaître**

### Résultats attendus

#### ✅ Comportements corrects
- Les menus se mettent à jour immédiatement après promotion
- Tous les boutons d'action sont accessibles
- Aucune erreur de permission
- Les rôles sont affichés correctement dans User Management

#### ❌ Problèmes à surveiller
- Menus qui ne s'affichent pas après promotion
- Erreurs 403/Unauthorized lors de l'accès aux fonctionnalités
- Besoin de se reconnecter pour voir les changements
- Rôles mal affichés dans l'interface

### Débogage

Si les menus ne se mettent pas à jour :
1. Ouvrir la console du navigateur (F12)
2. Vérifier les logs de permissions :
   ```
   Permissions updated in app component: {...}
   Current user permissions refreshed after promotion: {...}
   ```
3. Vérifier que l'API /auth/me retourne tous les rôles
4. Rafraîchir manuellement la page si nécessaire

### API de test

Pour tester via API directement :
```powershell
# Vérifier les rôles d'un utilisateur
$headers = @{"Authorization" = "Bearer YOUR_TOKEN"}
Invoke-RestMethod -Uri "http://localhost:8080/api/auth/me" -Headers $headers
```
