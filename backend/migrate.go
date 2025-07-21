package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/lib/pq"
)

func main() {
	// Connexion à la base de données
	dsn := "host=localhost user=goskill password=goskill dbname=skillmatrix port=5432 sslmode=disable"
	db, err := sql.Open("postgres", dsn)
	if err != nil {
		log.Fatal("Erreur de connexion:", err)
	}
	defer db.Close()

	// Lire le fichier SQL
	sqlBytes, err := os.ReadFile("migrate_roles.sql")
	if err != nil {
		log.Fatal("Erreur de lecture du fichier SQL:", err)
	}

	// Exécuter la migration
	_, err = db.Exec(string(sqlBytes))
	if err != nil {
		log.Fatal("Erreur d'exécution de la migration:", err)
	}

	fmt.Println("✅ Migration des rôles réussie!")
}
