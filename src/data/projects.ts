export type Project = {
  title: string;
  summary: string;
  stack: readonly string[];
  repoUrl: string | null;
};

export const projects: readonly Project[] = [
  {
    title: "DataStreamX",
    summary:
      "Real-time data streaming and processing pipeline using Apache Airflow, Kafka, Spark, PostgreSQL, Cassandra, Schema Registry, and Docker.",
    stack: [
      "Apache Airflow",
      "Kafka",
      "Spark",
      "PostgreSQL",
      "Cassandra",
      "Schema Registry",
      "Docker",
    ],
    repoUrl: null,
  },
  {
    title: "Financial Sentiment Fusion",
    summary:
      "Financial sentiment analysis combining FiQA and Financial PhraseBank datasets to improve sentiment analysis in financial text.",
    stack: ["FiQA", "Financial PhraseBank"],
    repoUrl: null,
  },
  {
    title: "SEEMS",
    summary:
      "Student Entry and Exit Monitoring System using face recognition, AI, and webcam-based monitoring to improve student tracking, security, and automated alerts.",
    stack: [],
    repoUrl: null,
  },
  {
    title: "Auto Insurance Fraud Detection (GenAI)",
    summary:
      "An AI-assisted system for identifying suspicious insurance claims through claim patterns, customer details, and fraud indicators.",
    stack: [],
    repoUrl: null,
  },
  {
    title: "Project Kappa",
    summary:
      "Real-time data engineering and sentiment analysis pipeline integrating streaming processing, OpenAI sentiment analysis, and Elasticsearch.",
    stack: ["OpenAI", "Elasticsearch"],
    repoUrl: null,
  },
];

export const visibleProjects = projects.filter(
  (project) => project.summary.trim() !== "",
);
