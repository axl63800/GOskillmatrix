package config

import (
	"log"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
	"skillmatrix/backend/models"
)

const defaultSkillDescription = "Auto-generated skill entry"

var defaultSkills = []string{
	".Net (+ .Net Core)",
	"Accelerate",
	"Accountability P&L",
	"Angular",
	"Ant",
	"API",
	"API RESTful",
	"Architecture \"design\"",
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
	"Xnet",
}

func seedSkills(db *gorm.DB) error {
	var existing []struct {
		Name string
	}

	if err := db.Model(&models.Skill{}).
		Where("name IN ?", defaultSkills).
		Find(&existing).Error; err != nil {
		return err
	}

	existingSet := make(map[string]struct{}, len(existing))
	for _, skill := range existing {
		existingSet[skill.Name] = struct{}{}
	}

	newSkills := make([]models.Skill, 0, len(defaultSkills)-len(existingSet))
	for _, skillName := range defaultSkills {
		if _, found := existingSet[skillName]; found {
			continue
		}
		newSkills = append(newSkills, models.Skill{
			Name:        skillName,
			Description: defaultSkillDescription,
		})
	}

	if len(newSkills) == 0 {
		log.Printf("Default skills already seeded (%d entries).", len(existingSet))
		return nil
	}

	if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&newSkills).Error; err != nil {
		return err
	}

	log.Printf("Seeded %d default skills (out of %d).", len(newSkills), len(defaultSkills))
	return nil
}
