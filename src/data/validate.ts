import { experience } from "./experience";
import { projects } from "./projects";

const expectedTitles = [
  "Data Analyst Associate",
  "Data Analyst Trainee",
  "Data Analyst Intern",
  "Machine Learning Intern",
  "Project Intern",
] as const;

if (experience.length !== expectedTitles.length) {
  throw new Error(
    `Expected ${expectedTitles.length} roles, found ${experience.length}.`,
  );
}

experience.forEach((role, index) => {
  const expected = expectedTitles[index];
  if (role.title !== expected) {
    throw new Error(`Unexpected role at position ${index}: ${role.title}.`);
  }
  if (role.summary === undefined && (role.groups?.length ?? 0) === 0) {
    throw new Error(`Role "${role.title}" has no supplied copy.`);
  }
});

if (projects.length !== 5) {
  throw new Error(`Expected 5 featured projects, found ${projects.length}.`);
}

for (const project of projects) {
  const hasSummary = project.summary !== null && project.summary.trim() !== "";
  if (project.summary !== null && !hasSummary) {
    throw new Error(
      `Project "${project.title}" is missing an approved description.`,
    );
  }
  if (!hasSummary && project.repoUrl !== null) {
    throw new Error(
      `Unapproved project "${project.title}" must not publish a link.`,
    );
  }
}
