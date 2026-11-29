export type Project = {
  title: string;
  summary: string | null;
  stack: readonly string[];
  repoUrl: string | null;
};

// Summaries and repository URLs stay empty until they are confirmed.
// The old bundle recorded these URLs, which are not rendered:
// DataStreamX: https://github.com/Gagan-KM/DataStreamX-Real-time-data-streaming-powered-by-Airflow-Kafka-and-Spark..git
// Financial Sentiment Fusion: https://github.com/Gagan-KM/FINANCIAL-SENTIMENT-FUSION-COMBINING-FIQA-AND-FINANCIAL-PHRASEBANK-FOR-ENHANCED-ANALYSIS.git
// SEEMS and the GenAI fraud title had no URL. The excluded C# fraud repository is not attached here.
// The fifth project slot is intentionally absent.
export const projects: readonly Project[] = [
  {
    title: "Auto Insurance Fraud Detection using Machine Learning and GenAI",
    summary: null,
    stack: [],
    repoUrl: null,
  },
  {
    title: "DataStreamX",
    summary: null,
    stack: [],
    repoUrl: null,
  },
  {
    title: "Financial Sentiment Fusion",
    summary: null,
    stack: [],
    repoUrl: null,
  },
  {
    title: "SEEMS",
    summary: null,
    stack: [],
    repoUrl: null,
  },
];

export const visibleProjects = projects.filter(
  (project) => project.summary !== null && project.summary.trim() !== "",
);
