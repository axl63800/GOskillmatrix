# Sécurité et Bonnes Pratiques

## ⚠️ IMPORTANT - Informations Sensibles

### Règles de Sécurité

1. **Mots de passe** : Ne jamais inclure de vrais mots de passe dans le code source
2. **Emails** : Utiliser des adresses email génériques pour les tests
3. **Tokens** : Ne pas commiter de tokens d'authentification réels
4. **Variables d'environnement** : Utiliser `.env` pour les données sensibles

### Scripts de Test

Les scripts de test (`test-*.js`, `test-*.ps1`) utilisent des exemples génériques :
- Email : `utilisateur@exemple.com`
- Mot de passe : `votre-mot-de-passe`

### Configuration

Avant d'utiliser les scripts de test :
1. Remplacez les valeurs d'exemple par vos propres données de test
2. Utilisez un utilisateur de test dédié
3. Ne partagez jamais vos vrais identifiants

### Variables d'Environnement Recommandées

```bash
# Fichier .env.example
TEST_USER_EMAIL=test@exemple.com
TEST_USER_PASSWORD=MotDePasseTest123!
JWT_SECRET=votre-secret-jwt-aleatoire
DB_PASSWORD=votre-mot-de-passe-db
```

### Nettoyage

Ce projet a été nettoyé de toute information sensible réelle.
Tous les exemples utilisent des données fictives.
