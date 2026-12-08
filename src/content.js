export const initialSettings = {
  heroTitle: "Ideas, engineered.\nExperiences, elevated.",
  heroDescription:
    "Thoughtful websites and practical software. Built with curiosity, crafted with purpose.",
  about:
    "I’m J.M. Sachintha Nirwan, a full-stack developer and the person behind VEXA Studio. I work with the MERN stack to turn ideas into useful web experiences. Alongside my studies at a private campus, I’m building my skills through hands-on projects and continued learning. My approach is simple: understand the problem, agree on an honest scope, and build with care.",
  email: "",
  phone: "",
  github: "",
  linkedin: "",
  availability: "Open to project conversations",
};
export const initialProjects = [
  "Jobelza",
  "Hotel Management",
  "POS",
  "Tuition Management",
  "Daily Loan Management",
  "NariCraft",
].map((title, i) => ({
  _id: `preview-${i}`,
  title,
  slug: title.toLowerCase().replaceAll(" ", "-"),
  category: [
    "Web application",
    "Business software",
    "Business software",
    "Education",
    "Business software",
    "Web application",
  ][i],
  summary:
    "A project in the VEXA Studio portfolio. A detailed case study will be added soon.",
  description:
    "Project details, screenshots and a live link are being prepared.",
  images: [],
  stack: [],
  order: i,
}));
export const initialServices = [
  [
    "Website development",
    "Thoughtful, responsive websites that make your business clear and easy to explore.",
  ],
  [
    "Business web applications",
    "Focused tools for everyday workflows, scoped to your needs and my development experience.",
  ],
  [
    "POS systems",
    "Practical point-of-sale interfaces and business workflows, designed around how you work.",
  ],
  [
    "UI/UX design",
    "Clear journeys, intentional interfaces and responsive layouts for web products.",
  ],
  [
    "LMS systems",
    "Learning platforms and tuition workflows that bring your educational content together.",
  ],
].map(([title, description], i) => ({ _id: i, title, description }));
