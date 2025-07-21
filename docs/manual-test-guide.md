# Guide de Test Manual - Permissions et Menu

## Objectif
Valider que le système de permissions multi-rôles fonctionne correctement et que le menu s'affiche dynamiquement selon les droits de l'utilisateur.

## Prérequis
- Backend démarré sur http://localhost:8080
- Frontend Angular démarré sur http://localhost:4200
- Base de données avec les utilisateurs de test

## Tests à effectuer

### 1. Test d'un utilisateur normal (USER)

#### Connexion
1. Ouvrir http://localhost:4200
2. Se connecter avec : `user@test.com` / `password123`
3. ✅ Vérifier que la connexion réussit

#### Menu et permissions
1. ✅ Vérifier que seuls ces éléments de menu sont visibles :
   - Dashboard
   - Skills (consultation)
   - User Profile
2. ✅ Vérifier que ces éléments ne sont PAS visibles :
   - Teams Management
   - Jobs Management
   - User Management
   - Admin functions

#### Composant de debug
1. Ouvrir la console développeur (F12)
2. ✅ Vérifier les logs de permissions dans la console
3. ✅ Chercher le composant "Permission Debug" sur la page
4. ✅ Vérifier que les rôles affichés sont : `["USER"]`

### 2. Test après promotion admin

#### Promotion par API
1. Exécuter le script : `.\test-full-permissions.ps1`
2. ✅ Vérifier que la promotion réussit
3. ✅ Vérifier que tous les rôles sont attribués

#### Test frontend après promotion
1. Dans le navigateur, se déconnecter
2. Se reconnecter avec : `user@test.com` / `password123`
3. ✅ Vérifier que TOUS les éléments de menu sont maintenant visibles :
   - Dashboard
   - Skills Management (complet)
   - Teams Management
   - Jobs Management
   - User Management
   - User Profile

#### Validation des permissions
1. ✅ Vérifier dans le composant de debug que les rôles sont : `["USER", "ADMIN", "TEAM_LEADER", "HR", "MANAGER"]`
2. ✅ Tester l'accès aux pages d'administration
3. ✅ Vérifier qu'aucune erreur n'apparaît dans la console

### 3. Test de persistance

#### Actualisation de page
1. Actualiser la page (F5)
2. ✅ Vérifier que les permissions persistent
3. ✅ Vérifier que le menu reste correct
4. ✅ Vérifier qu'aucune erreur "Cannot read properties of undefined" n'apparaît

#### Nouvel onglet
1. Ouvrir un nouvel onglet sur http://localhost:4200
2. ✅ Vérifier que l'utilisateur est toujours connecté
3. ✅ Vérifier que les permissions sont correctes

### 4. Test de nettoyage localStorage

#### Corruption simulée
1. Ouvrir les DevTools > Application > Local Storage
2. Modifier manuellement la valeur de `currentUser` pour corrompre les données
3. Actualiser la page
4. ✅ Vérifier que le StorageCleanupService corrige automatiquement les données
5. ✅ Vérifier les logs de nettoyage dans la console

### 5. Test de déconnexion/reconnexion

#### Cycle complet
1. Se déconnecter
2. ✅ Vérifier que le menu revient à l'état non-connecté
3. Se reconnecter avec un autre utilisateur
4. ✅ Vérifier que les permissions correspondent au nouvel utilisateur

## Scripts de test automatisés

### Test complet
```powershell
.\test-full-permissions.ps1
```

### Test menu en temps réel
```powershell
.\test-realtime-permissions.ps1
```

### Test spécifique du menu
```powershell
.\test-menu-permissions.ps1
```

## Indicateurs de réussite

### ✅ Critères de validation
- [ ] Aucune erreur dans la console navigateur
- [ ] Menu s'affiche correctement selon les rôles
- [ ] Promotion admin attribue tous les rôles
- [ ] Permissions persistent après actualisation
- [ ] StorageCleanupService fonctionne
- [ ] Composant de debug affiche les bonnes informations
- [ ] API backend répond correctement
- [ ] Transitions entre rôles fluides

### ❌ Erreurs à surveiller
- "Cannot read properties of undefined (reading 'includes')"
- Menu vide ou incorrect
- Permissions incohérentes
- Erreurs de compilation Angular
- Échecs d'API backend

## Troubleshooting

### Si le menu ne s'affiche pas correctement
1. Vérifier les logs dans la console
2. Utiliser le composant de debug des permissions
3. Consulter `docs/fix-menu-permissions.md`

### Si des erreurs de permissions apparaissent
1. Exécuter le nettoyage du localStorage
2. Vérifier la configuration des rôles dans le backend
3. Consulter `docs/error-resolution-guide.md`

### Si les tests automatisés échouent
1. Vérifier que backend et frontend sont démarrés
2. Vérifier la configuration de la base de données
3. Consulter les logs des services
