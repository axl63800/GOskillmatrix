#!/usr/bin/env pwsh

Write-Host "=== Adding Skills in Bulk ===" -ForegroundColor Green

# List of all skills to add
$skillsToAdd = @(
    ".Net (+ .Net Core)",
    "Accelerate",
    "Accountability P&L",
    "Angular",
    "Ant",
    "API",
    "API RESTful",
    "Architecture ""design""",
    "Articles PF/SF/MP",
    "AS400",
    "Azure / CDL : Analysis Services",
    "Azure / CFT",
    "Azure AI studio",
    "Azure Databricks (default PySpark else SQL if complexity)",
    "Azure Datafactory",
    "Azure Devops",
    "Azure Storage",
    "Azure Unity Catalog",
    "Board - Coûts par process",
    "Board - Frais perso (dont bridges)",
    "Board - Process bascule annuelle",
    "Board - Corporate",
    "Board - Process forecast (4 capsules DO/DC/LB/Region)",
    "Board - Paramétrage ouverture forecast (commun avec S&M)",
    "Board - Paramétrage des accès",
    "Board - Data Entry",
    "Board - Exports vers CDL",
    "Board - Paramétrage fermeture forecast",
    "Board - Process marche courante",
    "Board - Loading data & référentiels",
    "Board - Bridges",
    "Board - Reporting",
    "Board - Reporting indicator",
    "Board - Presentation (standard)",
    "Board - FCF Management, Credit",
    "Board - Process forecast FCF",
    "Board - Paramétrage ouverture forecast FCF",
    "Board - Data Entry FCF",
    "Board - Calcul du FCF Management",
    "Board - Calcul des KPI",
    "Board - Paramétrage fermeture forecast / envoi à Corpo",
    "Board - Process marche courante FCF",
    "Board - Loading data FCF",
    "Board - Reporting FCF",
    "Board - ITB",
    "Board - Manufacturing",
    "Board - SG&A",
    "Board - Architecture SG&A",
    "Board - Process forecast SG&A",
    "Board - Paramétrage ouverture forecast (FTE)",
    "Board - Paramétrage ouverture forecast (Expenses)",
    "Board - Data Entry FTE",
    "Board - Data Entry Expenses",
    "Board - Smart Import",
    "Board - Valorisation MASA",
    "Board - Average Costs (std/non std)",
    "Board - Exports vers CDL (pour GBU)",
    "Board - Algorithme de calcul de cost center (InTouch)",
    "Board - Process marche courante SG&A",
    "Board - Loading data & référentiels SG&A",
    "Board - Bridges SG&A",
    "Board - Reporting SG&A",
    "Board - Bascule annuelle SG&A",
    "Board - Workforce planning",
    "Board - Process bascule annuelle Workforce",
    "Board - Process marche courante Workforce",
    "Board - Loading data & référentiels Workforce",
    "Board - Sales and Margin",
    "Board - Process forecast S&M",
    "Board - Paramétrage ouverture forecast S&M",
    "Board - Init prix",
    "Board - Init rebates",
    "Board - Customer Mix",
    "Board - Data Entry (prix/Rebates/Volumes)",
    "Board - Saisie des APF",
    "Board - Smart Import S&M",
    "Board - Valorisation (dont conversion IFRS)",
    "Board - Exports vers CDL S&M",
    "Board - Process marche courante S&M",
    "Board - Loading data & référentiels S&M",
    "Board - Bridges S&M",
    "Board - Valo S&OP",
    "Board - Reporting S&M",
    "Board - Process bascule annuelle S&M",
    "C++",
    "CDL - Data Factory",
    "CDL - Databricks (with SQL)",
    "CDL - Services Azure (Overview and access)",
    "CDL Framework",
    "Chat GPT / Open AI (overall usage, prompt engineering)",
    "CNI Application overview",
    "CNI Extractor",
    "CNI Knowledge on input Data",
    "Cubus EV Usage",
    "CVM - CRV Management",
    "Cyber security by design",
    "D4X",
    "Data Engineering",
    "Data Ingestion - APIGee",
    "Data Ingestion - Kafka to Datastore",
    "Data Modelisation",
    "Databricks",
    "Datastage",
    "DAX",
    "DB2",
    "DBA",
    "Devops",
    "Devops eFDM (package, livraisons...)",
    "Documentations",
    "Dremio",
    "EasyPPM - Timesheet",
    "EasyPPM (reforecast)",
    "eFDM",
    "EOS Checklist",
    "EPM concept",
    "ETL",
    "ETL - PowerCenter",
    "FIRE",
    "Github Copilot usage",
    "GITlab",
    "Golden Gate",
    "HFM",
    "HFR",
    "Hibernate",
    "Hyperion",
    "Hyperion - LCM",
    "Hyperion Essbase",
    "Hyperion Planning",
    "Hyperion Shared Services",
    "Iseries",
    "Java",
    "Jenkins (modify or create jobs)",
    "Kafka",
    "Kubernetes",
    "LCM",
    "Lean & Agile",
    "Linux",
    "LK2",
    "LK2/LK3 - RMAT",
    "LK3",
    "MAESTRO",
    "Mainframe",
    "Management",
    "Microsoft Azure Datalake",
    "Microstrategy",
    "Node JS",
    "OBIEE",
    "DAC (Scheduler of OBIEE)",
    "ODI",
    "Operation by design SRE (System Reliability Engineering)",
    "Oracle Cloud",
    "Oracle DB",
    "Oracle EBS",
    "Pelican / CFT",
    "PL SQL",
    "Postgre",
    "Power BI",
    "Power BI Embedded",
    "PowerApps",
    "PowerBI",
    "PowerCenter",
    "PowerShell",
    "PPG",
    "PySpark",
    "Python",
    "Schedulers : Maestro / Batch / ETAP / CFT",
    "Security (eBIOS, pentests, SSO, Azure key...)",
    "Shell script / Unix",
    "Shell WDS",
    "Sonar",
    "Spark",
    "Splunk",
    "Springboot",
    "SQL",
    "Star-schema model",
    "Story telling",
    "SUR",
    "Synapse",
    "Talend",
    "Tests",
    "Tomcat",
    "TPS (new) support",
    "Training to other people",
    "Understand biz needs",
    "UNIX",
    "UX Design",
    "VBA",
    "VPV Architecture",
    "Windows Server",
    "Xnet"
)

Write-Host "Total skills to add: $($skillsToAdd.Count)" -ForegroundColor Cyan

# First, get existing skills to avoid duplicates
Write-Host "`nChecking existing skills..." -ForegroundColor Yellow

try {
    $existingSkillsResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method GET -Headers @{
        "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
        "Content-Type" = "application/json"
    }
    
    $existingSkillNames = $existingSkillsResponse | ForEach-Object { $_.name }
    Write-Host "Found $($existingSkillNames.Count) existing skills" -ForegroundColor Cyan
    
    # Filter out skills that already exist
    $newSkills = $skillsToAdd | Where-Object { $_ -notin $existingSkillNames }
    Write-Host "Skills to add (excluding duplicates): $($newSkills.Count)" -ForegroundColor Green
    
    if ($newSkills.Count -eq 0) {
        Write-Host "All skills already exist in the database!" -ForegroundColor Yellow
        exit 0
    }
    
    Write-Host "`nAdding new skills..." -ForegroundColor Yellow
    
    $successCount = 0
    $errorCount = 0
    
    foreach ($skillName in $newSkills) {
        try {
            $skillData = @{
                name = $skillName
                description = "Auto-generated skill entry"
            } | ConvertTo-Json
            
            $response = Invoke-RestMethod -Uri "http://localhost:8080/api/skills" -Method POST -Headers @{
                "Authorization" = "Bearer $((Get-Content .\backend\token.txt -Raw).Trim())"
                "Content-Type" = "application/json"
            } -Body $skillData
            
            Write-Host "✅ Added: $skillName (ID: $($response.ID))" -ForegroundColor Green
            $successCount++
            
        } catch {
            Write-Host "❌ Failed to add: $skillName - $($_.Exception.Message)" -ForegroundColor Red
            $errorCount++
        }
        
        # Small delay to avoid overwhelming the server
        Start-Sleep -Milliseconds 100
    }
    
    Write-Host "`n=== SUMMARY ===" -ForegroundColor Green
    Write-Host "✅ Successfully added: $successCount skills" -ForegroundColor Green
    Write-Host "❌ Failed to add: $errorCount skills" -ForegroundColor Red
    Write-Host "📊 Total skills requested: $($skillsToAdd.Count)" -ForegroundColor Cyan
    Write-Host "📊 Skills already existed: $($skillsToAdd.Count - $newSkills.Count)" -ForegroundColor Yellow
    
    if ($successCount -gt 0) {
        Write-Host "`n🎉 Skills have been added successfully!" -ForegroundColor Green
        Write-Host "You can now view them at: http://localhost:4200/skills" -ForegroundColor Cyan
    }
    
} catch {
    Write-Host "❌ Error loading existing skills: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Make sure the backend is running and you have valid authentication." -ForegroundColor Yellow
}
