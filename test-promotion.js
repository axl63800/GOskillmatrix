const axios = require('axios');

const BASE_URL = 'http://localhost:8080/api';

async function testPromotion() {
    try {
        console.log('🔍 Test de la promotion d\'un utilisateur');
        
        // REMARQUE: Remplacez par l'email de l'utilisateur à promouvoir
        const emailToPromote = 'utilisateur@exemple.com';
        
        // Test 1: Promouvoir l'utilisateur
        console.log('\n1. Promotion de l\'utilisateur...');
        const promoteResponse = await axios.post(`${BASE_URL}/auth/promote/${emailToPromote}`);
        console.log('✅ Promotion réussie:', promoteResponse.data);
        
        // Test 2: Tentative de connexion avec cet utilisateur pour vérifier son rôle
        console.log('\n2. Test de connexion pour vérifier le rôle...');
        try {
            const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
                email: emailToPromote,
                password: 'votre-mot-de-passe' // Remplacez par le mot de passe
            });
            
            if (loginResponse.data.user) {
                console.log('✅ Utilisateur connecté avec succès');
                console.log('📋 Rôles de l\'utilisateur:', loginResponse.data.user.roles || loginResponse.data.user.role);
                console.log('👤 Informations utilisateur:', {
                    name: loginResponse.data.user.name,
                    email: loginResponse.data.user.email,
                    roles: loginResponse.data.user.roles || [loginResponse.data.user.role]
                });
            }
        } catch (loginError) {
            if (loginError.response?.status === 401) {
                console.log('⚠️  L\'utilisateur existe mais les identifiants sont incorrects (normal si pas encore enregistré)');
            } else {
                console.log('❌ Erreur de connexion:', loginError.response?.data || loginError.message);
            }
        }
        
    } catch (error) {
        if (error.response?.status === 404) {
            console.log('⚠️  Utilisateur non trouvé - il faut d\'abord qu\'il s\'enregistre');
        } else {
            console.log('❌ Erreur:', error.response?.data || error.message);
        }
    }
}

testPromotion();
