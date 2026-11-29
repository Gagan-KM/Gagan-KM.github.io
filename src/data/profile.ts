export const profile = {
  name: "Gagan K M",
  roleLine: "Data Engineering | Analytics | Cloud",
  hero: "I work with data pipelines, analytics workflows, and cloud infrastructure. My experience spans building data solutions, automating reporting, managing deployments, and making data more reliable and accessible.",
  about: [
    "I'm a data professional interested in building systems that make working with data more reliable, efficient, and useful.",
    "My work has involved data processing and automation, reporting, cloud infrastructure, analytics, and deployment workflows. I enjoy understanding how different parts of a system connect, solving practical problems, and improving processes that people rely on.",
    "I'm particularly interested in data engineering, distributed processing, cloud platforms, and building things that work reliably beyond development.",
  ],
  contact:
    "I'm always happy to connect with people working in data, analytics, engineering, and technology.",
  // Confirmed public address was not in the repository. The old page showed a typo and is not used.
  email: null as string | null,
  // A Google Drive resume exists in the old build and was not confirmed as current.
  resumeHref: null as string | null,
  socials: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/gagan-k-m-a0580b285/",
    },
    {
      label: "GitHub",
      href: "https://github.com/Gagan-KM",
    },
  ],
} as const;
