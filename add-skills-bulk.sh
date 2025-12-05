#!/bin/bash

echo -e "\033[32m=== Adding Skills in Bulk ===\033[0m"

# NOTE: These skills are now seeded automatically when the backend starts
# (see backend/config/seed_skills.go). Keep this script handy for refreshing
# existing databases or for manual sync operations in external environments.

# List of all skills to add
skills_to_add=(
    ".Net (+ .Net Core)"
    "Accelerate"
    "Accountability P&L"
    "Angular"
    "Ant"
    "API"
    "API RESTful"
    "Architecture \"design\""
    "Articles PF/SF/MP"
    "AS400"
    "Azure / CDL : Analysis Services"
    "Azure / CFT"
    "Azure AI studio"
    "Azure Databricks (default PySpark else SQL if complexity)"
    "Azure Datafactory"
    "Azure Devops"
    "Azure Storage"
    "Azure Unity Catalog"
    "Board - Coûts par process"
    "Board - Frais perso (dont bridges)"
    "Board - Process bascule annuelle"
    "Board - Corporate"
    "Board - Process forecast (4 capsules DO/DC/LB/Region)"
    "Board - Paramétrage ouverture forecast (commun avec S&M)"
    "Board - Paramétrage des accès"
    "Board - Data Entry"
    "Board - Exports vers CDL"
    "Board - Paramétrage fermeture forecast"
    "Board - Process marche courante"
    "Board - Loading data & référentiels"
    "Board - Bridges"
    "Board - Reporting"
    "Board - Reporting indicator"
    "Board - Presentation (standard)"
    "Board - FCF Management, Credit"
    "Board - Process forecast FCF"
    "Board - Paramétrage ouverture forecast FCF"
    "Board - Data Entry FCF"
    "Board - Calcul du FCF Management"
    "Board - Calcul des KPI"
    "Board - Paramétrage fermeture forecast / envoi à Corpo"
    "Board - Process marche courante FCF"
    "Board - Loading data FCF"
    "Board - Reporting FCF"
    "Board - ITB"
    "Board - Manufacturing"
    "Board - SG&A"
    "Board - Architecture SG&A"
    "Board - Process forecast SG&A"
    "Board - Paramétrage ouverture forecast (FTE)"
    "Board - Paramétrage ouverture forecast (Expenses)"
    "Board - Data Entry FTE"
    "Board - Data Entry Expenses"
    "Board - Smart Import"
    "Board - Valorisation MASA"
    "Board - Average Costs (std/non std)"
    "Board - Exports vers CDL (pour GBU)"
    "Board - Algorithme de calcul de cost center (InTouch)"
    "Board - Process marche courante SG&A"
    "Board - Loading data & référentiels SG&A"
    "Board - Bridges SG&A"
    "Board - Reporting SG&A"
    "Board - Bascule annuelle SG&A"
    "Board - Workforce planning"
    "Board - Process bascule annuelle Workforce"
    "Board - Process marche courante Workforce"
    "Board - Loading data & référentiels Workforce"
    "Board - Sales and Margin"
    "Board - Process forecast S&M"
    "Board - Paramétrage ouverture forecast S&M"
    "Board - Init prix"
    "Board - Init rebates"
    "Board - Customer Mix"
    "Board - Data Entry (prix/Rebates/Volumes)"
    "Board - Saisie des APF"
    "Board - Smart Import S&M"
    "Board - Valorisation (dont conversion IFRS)"
    "Board - Exports vers CDL S&M"
    "Board - Process marche courante S&M"
    "Board - Loading data & référentiels S&M"
    "Board - Bridges S&M"
    "Board - Valo S&OP"
    "Board - Reporting S&M"
    "Board - Process bascule annuelle S&M"
    "C++"
    "CDL - Data Factory"
    "CDL - Databricks (with SQL)"
    "CDL - Services Azure (Overview and access)"
    "CDL Framework"
    "Chat GPT / Open AI (overall usage, prompt engineering)"
    "CNI Application overview"
    "CNI Extractor"
    "CNI Knowledge on input Data"
    "Cubus EV Usage"
    "CVM - CRV Management"
    "Cyber security by design"
    "D4X"
    "Data Engineering"
    "Data Ingestion - APIGee"
    "Data Ingestion - Kafka to Datastore"
    "Data Modelisation"
    "Databricks"
    "Datastage"
    "DAX"
    "DB2"
    "DBA"
    "Devops"
    "Devops eFDM (package, livraisons...)"
    "Documentations"
    "Dremio"
    "EasyPPM - Timesheet"
    "EasyPPM (reforecast)"
    "eFDM"
    "EOS Checklist"
    "EPM concept"
    "ETL"
    "ETL - PowerCenter"
    "FIRE"
    "Github Copilot usage"
    "GITlab"
    "Golden Gate"
    "HFM"
    "HFR"
    "Hibernate"
    "Hyperion"
    "Hyperion - LCM"
    "Hyperion Essbase"
    "Hyperion Planning"
    "Hyperion Shared Services"
    "Iseries"
    "Java"
    "Jenkins (modify or create jobs)"
    "Kafka"
    "Kubernetes"
    "LCM"
    "Lean & Agile"
    "Linux"
    "LK2"
    "LK2/LK3 - RMAT"
    "LK3"
    "MAESTRO"
    "Mainframe"
    "Management"
    "Microsoft Azure Datalake"
    "Microstrategy"
    "Node JS"
    "OBIEE"
    "DAC (Scheduler of OBIEE)"
    "ODI"
    "Operation by design SRE (System Reliability Engineering)"
    "Oracle Cloud"
    "Oracle DB"
    "Oracle EBS"
    "Pelican / CFT"
    "PL SQL"
    "Postgre"
    "Power BI"
    "Power BI Embedded"
    "PowerApps"
    "PowerBI"
    "PowerCenter"
    "PowerShell"
    "PPG"
    "PySpark"
    "Python"
    "Schedulers : Maestro / Batch / ETAP / CFT"
    "Security (eBIOS, pentests, SSO, Azure key...)"
    "Shell script / Unix"
    "Shell WDS"
    "Sonar"
    "Spark"
    "Splunk"
    "Springboot"
    "SQL"
    "Star-schema model"
    "Story telling"
    "SUR"
    "Synapse"
    "Talend"
    "Tests"
    "Tomcat"
    "TPS (new) support"
    "Training to other people"
    "Understand biz needs"
    "UNIX"
    "UX Design"
    "VBA"
    "VPV Architecture"
    "Windows Server"
    "Xnet"
)

echo -e "\033[36mTotal skills to add: ${#skills_to_add[@]}\033[0m"

# First, get existing skills to avoid duplicates
echo -e "\n\033[33mChecking existing skills...\033[0m"

# Check if token file exists
if [ ! -f "./backend/token.txt" ]; then
    echo -e "\033[31m❌ Error: Token file not found at ./backend/token.txt\033[0m"
    echo -e "\033[33mMake sure you have a valid authentication token.\033[0m"
    exit 1
fi

# Read token from file
TOKEN=$(cat ./backend/token.txt | tr -d '\n\r')

# Get existing skills
EXISTING_SKILLS_RESPONSE=$(curl -s -X GET "http://localhost:8080/api/skills" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json")

# Check if curl succeeded
if [ $? -ne 0 ]; then
    echo -e "\033[31m❌ Error: Failed to connect to the backend server\033[0m"
    echo -e "\033[33mMake sure the backend is running on http://localhost:8080\033[0m"
    exit 1
fi

# Parse existing skill names using jq (if available) or basic parsing
if command -v jq &> /dev/null; then
    # Use jq for JSON parsing
    EXISTING_SKILL_NAMES=($(echo "$EXISTING_SKILLS_RESPONSE" | jq -r '.[].name'))
else
    # Basic parsing without jq (less robust but functional)
    EXISTING_SKILL_NAMES=($(echo "$EXISTING_SKILLS_RESPONSE" | grep -o '"name":"[^"]*"' | sed 's/"name":"//g' | sed 's/"//g'))
fi

echo -e "\033[36mFound ${#EXISTING_SKILL_NAMES[@]} existing skills\033[0m"

# Filter out skills that already exist
new_skills=()
for skill in "${skills_to_add[@]}"; do
    exists=false
    for existing in "${EXISTING_SKILL_NAMES[@]}"; do
        if [ "$skill" = "$existing" ]; then
            exists=true
            break
        fi
    done
    if [ "$exists" = false ]; then
        new_skills+=("$skill")
    fi
done

echo -e "\033[32mSkills to add (excluding duplicates): ${#new_skills[@]}\033[0m"

if [ ${#new_skills[@]} -eq 0 ]; then
    echo -e "\033[33mAll skills already exist in the database!\033[0m"
    exit 0
fi

echo -e "\n\033[33mAdding new skills...\033[0m"

success_count=0
error_count=0

for skill_name in "${new_skills[@]}"; do
    # Escape quotes in skill name for JSON
    escaped_skill_name=$(echo "$skill_name" | sed 's/"/\\"/g')
    
    # Create JSON payload
    skill_data="{\"name\":\"$escaped_skill_name\",\"description\":\"Auto-generated skill entry\"}"
    
    # Make POST request
    response=$(curl -s -w "%{http_code}" -X POST "http://localhost:8080/api/skills" \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d "$skill_data")
    
    # Extract HTTP status code (last 3 characters)
    http_code="${response: -3}"
    response_body="${response%???}"
    
    if [ "$http_code" -eq 201 ] || [ "$http_code" -eq 200 ]; then
        # Extract ID from response if available
        if command -v jq &> /dev/null; then
            skill_id=$(echo "$response_body" | jq -r '.ID // .id // "N/A"')
        else
            skill_id=$(echo "$response_body" | grep -o '"ID":[0-9]*' | cut -d':' -f2 | head -1)
            if [ -z "$skill_id" ]; then
                skill_id=$(echo "$response_body" | grep -o '"id":[0-9]*' | cut -d':' -f2 | head -1)
            fi
            if [ -z "$skill_id" ]; then
                skill_id="N/A"
            fi
        fi
        
        echo -e "\033[32m✅ Added: $skill_name (ID: $skill_id)\033[0m"
        ((success_count++))
    else
        echo -e "\033[31m❌ Failed to add: $skill_name - HTTP $http_code\033[0m"
        if [ -n "$response_body" ]; then
            echo -e "\033[31m   Response: $response_body\033[0m"
        fi
        ((error_count++))
    fi
    
    # Small delay to avoid overwhelming the server
    sleep 0.1
done

echo -e "\n\033[32m=== SUMMARY ===\033[0m"
echo -e "\033[32m✅ Successfully added: $success_count skills\033[0m"
echo -e "\033[31m❌ Failed to add: $error_count skills\033[0m"
echo -e "\033[36m📊 Total skills requested: ${#skills_to_add[@]}\033[0m"
echo -e "\033[33m📊 Skills already existed: $((${#skills_to_add[@]} - ${#new_skills[@]}))\033[0m"

if [ $success_count -gt 0 ]; then
    echo -e "\n\033[32m🎉 Skills have been added successfully!\033[0m"
    echo -e "\033[36mYou can now view them at: http://localhost:4200/skills\033[0m"
fi
