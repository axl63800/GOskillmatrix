import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageCleanupService {
  
  /**
   * Nettoie les données corrompues du localStorage
   */
  cleanupCorruptedUserData(): void {
    try {
      const userStr = localStorage.getItem('auth_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        
        // Vérifier et corriger la structure de l'utilisateur
        if (user) {
          let needsUpdate = false;
          
          // Vérifier la propriété roles
          if (!user.roles || !Array.isArray(user.roles)) {
            console.warn('StorageCleanup: Fixing corrupted roles property');
            user.roles = ['USER']; // Rôle par défaut
            needsUpdate = true;
          }
          
          // Vérifier les propriétés requises
          if (!user.email || !user.name) {
            console.warn('StorageCleanup: User missing required properties, clearing storage');
            this.clearAuthData();
            return;
          }
          
          // Sauvegarder les données corrigées si nécessaire
          if (needsUpdate) {
            localStorage.setItem('auth_user', JSON.stringify(user));
            console.log('StorageCleanup: User data has been corrected');
          }
        }
      }
    } catch (error) {
      console.error('StorageCleanup: Error cleaning user data, clearing storage:', error);
      this.clearAuthData();
    }
  }
  
  /**
   * Efface complètement les données d'authentification
   */
  clearAuthData(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    console.log('StorageCleanup: Auth data cleared');
  }
  
  /**
   * Valide les données utilisateur actuelles
   */
  validateCurrentUserData(): boolean {
    try {
      const userStr = localStorage.getItem('auth_user');
      if (!userStr) return false;
      
      const user = JSON.parse(userStr);
      return user && 
             user.email && 
             user.name && 
             user.roles && 
             Array.isArray(user.roles);
    } catch {
      return false;
    }
  }
}
