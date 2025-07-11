# Cahier des Spécifications Fonctionnelles  
## Projet : Matrice de Compétences

---

## 1. Présentation du projet

Développer une application web permettant de gérer les compétences des collaborateurs, les métiers, les équipes et de fournir des reportings adaptés à chaque persona.

---

## 2. Personas et droits

### 2.1 Administrateur
- Accès total à toutes les fonctionnalités (gestion des utilisateurs, des skills, des métiers, des équipes, reporting, etc.).

### 2.2 Gestionnaire des skills
- Ajouter, modifier, supprimer des skills.
- Créer, modifier, supprimer des métiers.
- Définir les niveaux de skills nécessaires par métier et par séniorité.

### 2.3 Gestionnaire d’équipe
- Créer, modifier, supprimer des équipes.
- Définir les skills nécessaires pour chaque équipe.
- Définir le nombre de personnes nécessaires par skill dans l’équipe.
- Gérer la liste des membres de son équipe.

### 2.4 Utilisateur
- Consulter la liste des skills attendus pour son métier/service.
- Saisir son niveau de compétence pour chaque skill.
- Indiquer son appétence pour chaque skill.

---

## 3. Fonctionnalités principales

### 3.1 Gestion des skills (CRUD)
- Création, modification, suppression, consultation des skills.

### 3.2 Gestion des métiers (CRUD)
- Création, modification, suppression, consultation des métiers.
- Association des skills et niveaux requis à chaque métier selon la séniorité.

### 3.3 Gestion des équipes (CRUD)
- Création, modification, suppression, consultation des équipes.
- Définition des skills nécessaires par équipe et du nombre de personnes requises par skill.
- Gestion des membres de l’équipe.

### 3.4 Gestion des compétences des personnes
- Saisie par l’utilisateur de son niveau de compétence pour chaque skill.
- Saisie de l’appétence pour chaque skill.

### 3.5 Gestion des skills/équipe (CRUD)
- Association/dissociation de skills à une équipe.
- Définition du niveau requis par skill pour l’équipe.

---

## 4. Reporting

### 4.1 Reporting individuel
- Pour chaque personne : liste des skills à remettre à niveau en fonction de son métier et du niveau requis.

### 4.2 Reporting équipe
- Pour chaque équipe : 
  - Liste des skills manquants ou en sous-effectif par rapport aux besoins définis.
  - Reporting détaillé des membres de l’équipe (compétences, appétences, écarts par rapport aux besoins).

---

## 5. Contraintes techniques et ergonomiques
- Application web responsive.
- Interface intuitive adaptée à chaque persona.
- Sécurité des accès selon les rôles.
- Historisation des modifications (audit trail).

---

## 6. Évolutions possibles
- Intégration avec des outils RH existants.
- Export des reportings (PDF, Excel).
- Notifications