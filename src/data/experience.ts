export type ExperienceGroup = {
  label: string;
  items: readonly string[];
};

export type ExperienceEntry = {
  company: string;
  title: string;
  start: string;
  end: string;
  summary?: string;
  groups?: readonly ExperienceGroup[];
};

// Trainee start is stored exactly as supplied ("August 2022025") until it is confirmed.
export const experience: readonly ExperienceEntry[] = [
  {
    company: "Robosoft Technologies",
    title: "Data Analyst Associate",
    start: "September 2026",
    end: "Present",
    groups: [
      {
        label: "Data Quest",
        items: [
          "Automated Databricks reporting workflows, including Chairman Daily Sales reports with reconciliation checks and Birthday SIP campaign data processing through SFTP.",
          "Managed Azure PostgreSQL Flexible Server and Power BI On-premises Gateway to support secure connectivity and scheduled dashboard refreshes.",
        ],
      },
      {
        label: "AudienceIQ",
        items: [
          "Built Azure DevOps CI/CD pipelines across Dev, UAT, and Production for frontend and backend deployments, including builds, migrations, and Linux service automation.",
          "Provisioned Azure VM and Blob Storage using Managed Identity, RBAC, and network restrictions for secure application access.",
        ],
      },
    ],
  },
  {
    company: "Robosoft Technologies",
    title: "Data Analyst Trainee",
    start: "August 2022025",
    end: "August 2026",
    groups: [
      {
        label: "Data Quest",
        items: [
          "Implemented a monthly AMFI data pipeline using the Medallion Architecture in Databricks.",
          "Automated AMC vs Industry insights using Databricks Workflows and email delivery.",
          "Developed Power BI dashboards for AMC vs Industry comparison, incentive metrics, and RFM analysis.",
          "Built a metadata-driven pipeline for large data loads with dynamic key resolution, deduplication, validation, and schema evolution.",
          "Automated daily RM-wise sales reporting and built pipeline monitoring for workflow status, data loads, and Gold-to-PostgreSQL reconciliation.",
        ],
      },
      {
        label: "Tiedot",
        items: [
          "Deployed a full-stack application on AWS EC2.",
          "Containerized frontend and backend services using Docker and configured NGINX for routing.",
          "Managed Databricks workspace structure, access control, and resource management.",
        ],
      },
    ],
  },
  {
    company: "Robosoft Technologies",
    title: "Data Analyst Intern",
    start: "February 2025",
    end: "August 2025",
    summary:
      "Worked with real-world datasets, analytics, and data-driven problem solving while developing practical skills in data analysis and engineering.",
  },
  {
    company: "Insights Co.",
    title: "Machine Learning Intern",
    start: "July 2024",
    end: "August 2024",
    summary:
      "Created and implemented machine learning models to extract insights from complex datasets.",
  },
  {
    company: "Torus Solutions",
    title: "Project Intern",
    start: "April 2023",
    end: "July 2023",
    summary:
      "Contributed to the development of an Auto Insurance Fraud Detection project using C# and Machine Learning.",
  },
];
