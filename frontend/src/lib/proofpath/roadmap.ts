import type { RoadmapTask, RoadmapWeek } from "./types";

// DEMO CONTENT — a fixed 4-week Frontend Developer Intern roadmap.
// Later this will be generated per student by the AI service.
export const ROADMAP: RoadmapWeek[] = [
  {
    week: 1,
    title: "Foundations: HTML & CSS",
    goal: "Build clean, accessible page layouts that work on any screen size.",
    tasks: [
      { id: "w1d1", day: 1, title: "Semantic HTML page structure", skillId: "html", minutes: 90, objective: "Use landmarks, headings and accessible form elements correctly.", exercise: "Mark up a personal profile page using header, main, section and footer." },
      { id: "w1d2", day: 2, title: "CSS box model & Flexbox", skillId: "css", minutes: 90, objective: "Control spacing and alignment with the box model and Flexbox.", exercise: "Build a navigation bar that aligns logo and links with Flexbox." },
      { id: "w1d3", day: 3, title: "CSS Grid layouts", skillId: "css", minutes: 90, objective: "Create two-dimensional layouts with Grid.", exercise: "Recreate a three-column card gallery using CSS Grid." },
      { id: "w1d4", day: 4, title: "Mobile-first media queries", skillId: "responsive", minutes: 75, objective: "Design for small screens first, then scale up.", exercise: "Make your card gallery adapt across three breakpoints." },
      { id: "w1d5", day: 5, title: "Git basics & first repository", skillId: "git", minutes: 60, objective: "Track changes with commits and publish to GitHub.", exercise: "Push your week-1 pages to a new GitHub repo with a README." },
    ],
  },
  {
    week: 2,
    title: "JavaScript Essentials",
    goal: "Write JavaScript that makes pages interactive and handles data.",
    tasks: [
      { id: "w2d1", day: 1, title: "Variables, types and functions", skillId: "javascript", minutes: 90, objective: "Understand let/const, data types and reusable functions.", exercise: "Write a small tip-calculator with pure functions." },
      { id: "w2d2", day: 2, title: "Arrays & objects (map, filter, reduce)", skillId: "javascript", minutes: 90, objective: "Transform lists of data with array methods.", exercise: "Filter, sort and total a product list." },
      { id: "w2d3", day: 3, title: "DOM selection and events", skillId: "javascript", minutes: 90, objective: "Respond to user actions by updating the page.", exercise: "Build an interactive to-do list with add and delete." },
      { id: "w2d4", day: 4, title: "Async JavaScript & Promises", skillId: "javascript", minutes: 90, objective: "Handle delayed results with Promises and async/await.", exercise: "Simulate a delayed data load with loading and error states." },
      { id: "w2d5", day: 5, title: "Branches & pull requests", skillId: "git", minutes: 60, objective: "Work on features in branches and merge safely.", exercise: "Add a feature on a branch and merge it through a pull request." },
    ],
  },
  {
    week: 3,
    title: "React Fundamentals",
    goal: "Build component-based interfaces and connect them to real data.",
    tasks: [
      { id: "w3d1", day: 1, title: "Components, JSX and props", skillId: "react", minutes: 90, objective: "Split UI into small reusable components.", exercise: "Break a profile card into reusable React components." },
      { id: "w3d2", day: 2, title: "State and events with useState", skillId: "react", minutes: 90, objective: "Manage changing data inside components.", exercise: "Build a form with controlled inputs and live preview." },
      { id: "w3d3", day: 3, title: "Lists, keys and conditional rendering", skillId: "react", minutes: 75, objective: "Render dynamic lists and show content conditionally.", exercise: "Render a filterable course list with an empty state." },
      { id: "w3d4", day: 4, title: "Fetching REST APIs in React", skillId: "rest-apis", minutes: 90, objective: "Request JSON data and handle loading and errors.", exercise: "Display data from a public REST API with loading and error states." },
      { id: "w3d5", day: 5, title: "Responsive UI with Tailwind CSS", skillId: "responsive", minutes: 75, objective: "Style components responsively with utility classes.", exercise: "Make your course list look great on mobile and desktop." },
    ],
  },
  {
    week: 4,
    title: "Portfolio Proof Project",
    goal: "Ship one complete project that proves your skills to recruiters.",
    tasks: [
      { id: "w4d1", day: 1, title: "Plan the project & component tree", skillId: "react", minutes: 60, objective: "Turn an idea into pages, components and data.", exercise: "Sketch pages and components for a mini job-application tracker." },
      { id: "w4d2", day: 2, title: "Build the core features", skillId: "react", minutes: 120, objective: "Implement create, edit and delete flows.", exercise: "Add, edit and remove entries using React state." },
      { id: "w4d3", day: 3, title: "Integrate an API & persist data", skillId: "rest-apis", minutes: 90, objective: "Combine API data with browser storage.", exercise: "Load starter data from an API and save changes to localStorage." },
      { id: "w4d4", day: 4, title: "Polish: responsive & accessible", skillId: "responsive", minutes: 75, objective: "Check layouts, contrast and keyboard access.", exercise: "Test on three screen sizes and fix any contrast issues." },
      { id: "w4d5", day: 5, title: "Deploy & document", skillId: "git", minutes: 60, objective: "Publish your work and explain it clearly.", exercise: "Deploy to a free host and write a README with screenshots." },
    ],
  },
];

export const ALL_TASKS: RoadmapTask[] = ROADMAP.flatMap((w) => w.tasks);
export const TOTAL_TASKS = ALL_TASKS.length;
export const TOTAL_MINUTES = ALL_TASKS.reduce((s, t) => s + t.minutes, 0);

export function weekMinutes(week: RoadmapWeek): number {
  return week.tasks.reduce((s, t) => s + t.minutes, 0);
}

export function formatMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
