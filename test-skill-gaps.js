// Test script pour vérifier l'endpoint /teams/:id/skill-gaps
const fetch = require('node-fetch');

// Configuration
const API_BASE = 'http://localhost:8080/api';
const token = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3MzczNTE3NjAsInVzZXJfaWQiOjF9.dJjT6WzjXLumQEBV6Z1sAKfqz4BLAJPaLUKuSKG-mQs'; // Votre token

async function testSkillGaps() {
    try {
        console.log('🧪 Testing Team Skill Gaps API...\n');
        
        // 1. Get all teams first
        console.log('📋 Getting teams...');
        const teamsResponse = await fetch(`${API_BASE}/teams`, {
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json'
            }
        });
        
        if (!teamsResponse.ok) {
            throw new Error(`Teams API error: ${teamsResponse.status} ${teamsResponse.statusText}`);
        }
        
        const teamsData = await teamsResponse.json();
        console.log(`✅ Found ${teamsData.data.length} teams\n`);
        
        // 2. Test skill gaps for each team
        for (const team of teamsData.data) {
            console.log(`🎯 Testing skill gaps for team: ${team.name} (ID: ${team.ID})`);
            
            const skillGapsResponse = await fetch(`${API_BASE}/teams/${team.ID}/skill-gaps`, {
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!skillGapsResponse.ok) {
                console.log(`❌ Error for team ${team.ID}: ${skillGapsResponse.status} ${skillGapsResponse.statusText}`);
                continue;
            }
            
            const skillGapsData = await skillGapsResponse.json();
            console.log(`📊 Skill gaps for "${team.name}":`);
            
            if (skillGapsData.length === 0) {
                console.log('   No required skills defined for this team');
            } else {
                skillGapsData.forEach(gap => {
                    const status = gap.gap === 0 ? '✅ COVERED' : `❌ GAP: ${gap.gap}`;
                    console.log(`   - ${gap.skillName}: Level ${gap.required} (${gap.currentCount}/${gap.requiredCount}) ${status}`);
                });
            }
            console.log('');
        }
        
        console.log('🎉 Test completed successfully!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testSkillGaps();
