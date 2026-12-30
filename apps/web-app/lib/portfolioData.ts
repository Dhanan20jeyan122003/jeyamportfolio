// Single source of truth for the portfolio page content.

export const GITHUB_URL = "https://github.com/Dhanan20jeyan122003";
export const LINKEDIN_URL = "https://www.linkedin.com/in/dhananjeyan-m-837139217/";
export const EMAIL = "kmayan1967@gmail.com";
export const RESUME_URL = "/Resume_.pdf?v=2026-12-30";

export const ROLES = ["AI Engineer", "Full-stack Developer", "Java & Spring Boot Dev", "GenAI Builder"];

export const ORB_QA = [
  { q: "where does he work?", a: "He is a Junior Software Engineer at WBC Software Lab." },
  { q: "has he built AI projects?", a: "Yes, he built a Heart Disease Prediction system using Hybrid ML." },
  { q: "where did he intern?", a: "He interned at SetNext, Accent Techno Soft, and Phoenix Soft Tech." },
  { q: "what databases does he use?", a: "He has experience working with MySQL, MongoDB, and SQLite." },
];

export type ProjectCategory = "ai" | "full" | "front";
export type ProjectVisual = "ecg" | "shop" | "school" | "chat" | "sofa" | "book";

export interface Project {
  id: string;
  cat: ProjectCategory;
  catLabel: string;
  featured?: boolean;
  light?: boolean;
  visual: ProjectVisual;
  title: string;
  desc: string;
  stack: string[];
  grad: string;
  accent: string;
  accentText?: string;
  repo: string;
  highlights: string[];
}

export const PROJECTS: Project[] = [
  {
    id: "heart", cat: "ai", catLabel: "AI / ML", featured: true, visual: "ecg",
    title: "Heart Disease Prediction", desc: "Hybrid ML/DL models for improved diagnosis accuracy.",
    stack: ["Python", "ML/DL"], grad: "linear-gradient(135deg,#7C5CFF 0%,#9d7aff 55%,#c2a8ff 100%)", accent: "#7C5CFF",
    repo: `${GITHUB_URL}/Final-Year-Project`,
    highlights: [
      "Trained and compared classic ML and deep-learning models",
      "Combined them into a hybrid model to improve diagnosis accuracy",
      "Handled data preprocessing, feature selection and evaluation",
    ],
  },
  {
    id: "eflyer", cat: "full", catLabel: "Full-stack", visual: "shop",
    title: "E-Commerce Eflyer", desc: "Full-stack e-commerce with authentication and product management.",
    stack: ["React", "Express"], grad: "linear-gradient(135deg,#FF4D6D 0%,#ff7a93 60%,#ffa3b4 100%)", accent: "#FF4D6D", accentText: "#D6314F",
    repo: `${GITHUB_URL}/e-commerce-Eflyer`,
    highlights: ["User authentication and protected routes", "Product listing and management", "React front-end talking to an Express API"],
  },
  {
    id: "school", cat: "full", catLabel: "Full-stack", visual: "school",
    title: "School Management System", desc: "User management, attendance, marks, assignments & notices.",
    stack: ["Spring Boot", "MySQL"], grad: "linear-gradient(135deg,#1B1030 0%,#2a1d45 60%,#3d2a66 100%)", accent: "#7C5CFF",
    repo: `${GITHUB_URL}/School_Management_System`,
    highlights: ["Role-based user management", "Attendance, marks and assignment modules", "Notice board for school-wide updates"],
  },
  {
    id: "orb", cat: "ai", catLabel: "AI / ML", featured: true, visual: "chat",
    title: "Dhananjeyan's AI Assistant — Portfolio",
    desc: "This very site: a portfolio with a built-in AI assistant that answers questions about my work, live.",
    stack: ["Next.js", "RAG", "pgvector", "Groq"], grad: "linear-gradient(135deg,#5C3FE0 0%,#7C5CFF 45%,#FF4D6D 110%)", accent: "#7C5CFF",
    repo: `${GITHUB_URL}/jeyamportfolio`,
    highlights: [
      "Retrieval-augmented chat over my resume, projects and skills",
      "Cohere embeddings + pgvector similarity search in Postgres",
      "Groq-hosted LLM with streamed answers, deployed on Vercel",
    ],
  },
  {
    id: "furniture", cat: "front", catLabel: "Frontend", visual: "sofa", light: true,
    title: "Furniture Website", desc: "Responsive furniture e-commerce interface with filters and interactive forms.",
    stack: ["HTML/CSS", "JS"], grad: "linear-gradient(135deg,#FFE08A 0%,#FFD166 45%,#ffb703 100%)", accent: "#ffb703", accentText: "#c98a00",
    repo: `${GITHUB_URL}/Furniture-website`,
    highlights: ["Responsive layout across phone, tablet and desktop", "Product filters and interactive forms", "Built with plain HTML, CSS and JavaScript"],
  },
  {
    id: "ebook", cat: "full", catLabel: "Full-stack", visual: "book",
    title: "E-Book Management", desc: "Full CRUD book management with authentication and session handling.",
    stack: ["Java/JSP", "MySQL"], grad: "linear-gradient(135deg,#118AB2 0%,#0b6585 55%,#073B4C 100%)", accent: "#118AB2",
    repo: `${GITHUB_URL}/E_Book`,
    highlights: ["Full create / read / update / delete for books", "Login with session handling", "JSP views on top of a MySQL database"],
  },
];

export const FILTERS: { key: "all" | ProjectCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ai", label: "AI / ML" },
  { key: "full", label: "Full-stack" },
  { key: "front", label: "Frontend" },
];

export const EXPERIENCE = [
  {
    role: "Junior Software Engineer", company: "WBC Software Lab, Karaikkudi", when: "Mar 2026 — Present", current: true,
    text: "Working as a full-time Junior Software Engineer. Contributing to the development of software solutions, AI solutions and full-stack web applications.",
  },
  {
    role: "AI/ML Engineer Intern", company: "SetNext, Erode", when: "Dec 2025 — Feb 2026",
    text: "Developed and trained machine learning models for prediction and data analysis. Assisted in data preprocessing, model evaluation, and AI feature integration.",
  },
  {
    role: "Full Stack Web Development Intern", company: "Accent Techno Soft", when: "Jul 2024 — Aug 2024",
    text: "Developed mini full-stack apps using React.js, Node.js, MongoDB. Experience in API integration, deployment, and version control.",
  },
  {
    role: "Android App Development Intern", company: "Phoenix Soft Tech", when: "Jun 2023 — Jul 2023",
    text: "Built Android apps with Java, improving UI/UX. Integrated SQLite and Google Maps API for data storage and location services.",
  },
];

export type SkillIcon = "spark" | "code" | "db" | "tool";

export const SKILLS: { title: string; accent: string; accentText?: string; onAccent?: string; icon: SkillIcon; items: string[] }[] = [
  { title: "AI & Generative AI", accent: "#7C5CFF", icon: "spark", items: ["LLMs", "Ollama", "Prompt Engineering", "Agentic AI", "RAG", "MCP", "Chatbots"] },
  { title: "Languages & UI", accent: "#FF4D6D", accentText: "#D6314F", icon: "code", items: ["Java", "Python", "JavaScript", "HTML5", "CSS3", "React.js", "JSP"] },
  { title: "Backend & Data", accent: "#9fd400", accentText: "#5f8000", onAccent: "#1B1030", icon: "db", items: ["Spring Boot", "FastAPI", "Node.js", "Express", "MySQL", "MongoDB", "SQLite"] },
  { title: "Tools & Soft Skills", accent: "#ffb703", accentText: "#a87700", onAccent: "#1B1030", icon: "tool", items: ["Git", "GitHub", "VS Code", "Tomcat", "Problem Solving", "Teamwork"] },
];

export const SKILL_COUNT = SKILLS.reduce((n, s) => n + s.items.length, 0);

/** [name, badge mark, badge colour, badge text colour] */
export type Tech = [string, string, string, string?];

export const TECH_BELT: Tech[][] = [
  [["Java", "Jv", "#E76F00"], ["React.js", "Re", "#61DAFB", "#1B1030"], ["Spring Boot", "Sb", "#6DB33F"], ["Python", "Py", "#3776AB"],
   ["FastAPI", "Fa", "#009688"], ["Ollama", "Ol", "#F3F0FA", "#1B1030"], ["LLMs", "AI", "#7C5CFF"], ["RAG", "Rg", "#FF4D6D"], ["JavaScript", "JS", "#F7DF1E", "#1B1030"]],
  [["Agentic AI", "Ag", "#7C5CFF"], ["MySQL", "My", "#4479A1"], ["MongoDB", "Mo", "#47A248"], ["Git", "Gt", "#F05032"],
   ["HTML/CSS", "<>", "#E34F26"], ["Node.js", "No", "#5FA04E"], ["MCP", "Mc", "#C6FF3D", "#1B1030"], ["Prompt Engineering", "Pe", "#FF4D6D"], ["SQLite", "Sq", "#0F80CC"]],
];
