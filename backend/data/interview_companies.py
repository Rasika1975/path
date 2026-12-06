"""Startup Interview Prep data, sourced from the two uploaded PDFs:
  A = "Company-Specific Interview Insights" (candidate-reported, company-specific)
  B = "Startup Internships Guide — Companies, Requirements & Interview Questions" (role-level guide)

source_type:
  reported  – company-specific question reported by candidates (PDF A). Statement kept as in the PDF.
  guide     – role-level question from PDF B, listed for a group of target companies (not company-reported).
  practice  – written by ProofPath for practice. NEVER presented as an interview question.
Hints/solutions/tests are ProofPath suggestions unless `pdf_hint` (taken from the PDF) is set.
Websites: official homepages added by ProofPath (not in the PDFs), verified to load; None = not verified.
"""

COMPANIES = [
    # ---- PDF B: Data Analytics ----
    {"id": "privado", "name": "privado.ai", "website": "https://www.privado.ai", "location": "Pune (Hybrid / Onsite)", "description": "Privacy engineering & data-flow scanning SaaS", "source": "B",
     "roles": [{"role_id": "data-analyst", "title": "Data Analytics Intern", "skills": ["SQL", "Python", "Linux basics", "Analytical problem-solving"], "requirement": "Ability to inspect data flows, query structured datasets, and write clean scripts."}]},
    {"id": "ekovits", "name": "Ekovits", "website": "https://www.ekovits.com", "location": "Pune / Remote", "description": "IT & business process solutions for startups", "source": "B",
     "roles": [{"role_id": "data-analyst", "title": "Data Analytics Intern", "skills": ["Excel / Google Sheets", "Data & Business Analysis", "Research"], "requirement": "Strong spreadsheet modeling, reporting clarity, and structured research notes."}]},
    {"id": "careernaksha", "name": "CareerNaksha", "website": "https://www.careernaksha.com", "location": "Vadodara / Remote", "description": "EdTech & career analytics platform", "source": "B",
     "roles": [{"role_id": "data-analyst", "title": "Data Analytics Intern", "skills": ["Data cleaning", "Excel / BI dashboards", "Python / SQL basics"], "requirement": "Hands-on project showing data extraction, cleaning, and visualization."}]},
    {"id": "razorpay", "name": "Razorpay", "website": "https://razorpay.com", "location": "Bengaluru / Mumbai / Pune / Hybrid", "description": "Growth-stage Fintech (listed with Zepto and Meesho)", "source": "B",
     "roles": [{"role_id": "data-analyst", "title": "Data Analytics Intern", "skills": ["Advanced SQL (joins, window functions)", "Python (pandas)", "Tableau / Power BI", "A/B test metrics"], "requirement": "1–2 end-to-end analytics projects (funnel drop-off, retention, or revenue dashboards) + business case thinking."}]},
    {"id": "zepto", "name": "Zepto", "website": "https://www.zeptonow.com", "location": "Bengaluru, India", "description": "Grocery-delivery / quick-commerce startup (Series E unicorn)", "source": "A+B",
     "process": ["Round 1 (Technical): JavaScript/ES questions on advanced concepts — two problem-solving questions and a polyfill question (bind, call, apply). Difficulty: Moderate–High.",
                 "Round 2 (Coding): 1-hour coding challenge (“product-level code in 1 hr”)."],
     "evidence": "Candidate-reported (Glassdoor, Jan 2024). Glassdoor post lists Sr. Frontend Developer; used in the PDF as a proxy for the entry-level process.",
     "roles": [{"role_id": "frontend", "title": "Frontend Developer Intern", "skills": ["JavaScript", "ES6", "DOM/API", "Algorithms", "Data Structures"], "requirement": "Reported process: JS/ES advanced concepts, polyfills, and a 1-hour product-level coding round."},
               {"role_id": "data-analyst", "title": "Data Analytics Intern", "skills": ["Advanced SQL (joins, window functions)", "Python (pandas)", "Tableau / Power BI", "A/B test metrics"], "requirement": "1–2 end-to-end analytics projects (funnel drop-off, retention, or revenue dashboards) + business case thinking."}]},
    {"id": "meesho", "name": "Meesho", "website": "https://www.meesho.com", "location": "Bengaluru / Mumbai / Pune / Hybrid", "description": "Growth-stage E-commerce (listed with Razorpay and Zepto)", "source": "B",
     "roles": [{"role_id": "data-analyst", "title": "Data Analytics Intern", "skills": ["Advanced SQL (joins, window functions)", "Python (pandas)", "Tableau / Power BI", "A/B test metrics"], "requirement": "1–2 end-to-end analytics projects (funnel drop-off, retention, or revenue dashboards) + business case thinking."}]},
    # ---- PDF B: UI/UX ----
    {"id": "onecard", "name": "OneCard", "website": "https://www.getonecard.app", "location": "Pune (Onsite / Hybrid)", "description": "Mobile-first credit card fintech", "source": "B",
     "roles": [{"role_id": "uiux", "title": "UI/UX Design Intern", "skills": ["Figma (Auto Layout, components, prototyping)", "Mobile UI patterns", "User flows"], "requirement": "Portfolio with 2–3 mobile app case studies showing wireframes, visual hierarchy, and usability reasoning."}]},
    {"id": "qurovo", "name": "Qurovo", "website": None, "location": "Remote", "description": "Digital product & brand studio", "source": "B",
     "roles": [{"role_id": "uiux", "title": "UI/UX Design Intern", "skills": ["Wireframing", "UI/UX design", "Adobe Illustrator / Photoshop", "Figma"], "requirement": "Clean visual sense, brand-consistent screens, and interactive prototypes."}]},
    {"id": "accesco", "name": "Accesco Living", "website": "https://www.accescoliving.com", "location": "Remote", "description": "Consumer & lifestyle platform", "source": "B",
     "roles": [{"role_id": "uiux", "title": "UI/UX Design Intern", "skills": ["UX research", "Wireframing", "User flows", "Prototyping"], "requirement": "Ability to redesign user journeys (such as onboarding or checkout) with clear UX rationale."}]},
    {"id": "whatfix", "name": "Whatfix", "website": "https://whatfix.com", "location": "Bengaluru / Pune / Hybrid", "description": "B2B SaaS digital adoption platform", "source": "B",
     "roles": [{"role_id": "uiux", "title": "UI/UX Design Intern", "skills": ["Design systems", "Figma", "SaaS workflow UX", "Usability testing"], "requirement": "Case studies demonstrating complex B2B workflow simplification."}]},
    # ---- PDF B: Frontend ----
    {"id": "flitzoom", "name": "Flitzoom Online Services", "website": None, "location": "Pune", "description": "Early-stage web product startup", "source": "B",
     "roles": [{"role_id": "frontend", "title": "Frontend Development Intern", "skills": ["React", "Next.js", "JavaScript / TypeScript", "Supabase"], "requirement": "Deployed React/Next.js projects on GitHub + ability to ship UI features quickly."}]},
    {"id": "ayur-ai", "name": "Ayur AI", "website": None, "location": "Chennai / Remote", "description": "Healthcare AI & analytics startup", "source": "B",
     "roles": [{"role_id": "frontend", "title": "Frontend Development Intern", "skills": ["Responsive HTML/CSS", "JS/React", "Interactive data visualization charts"], "requirement": "Experience building responsive dashboards and rendering API data cleanly."}]},
    {"id": "crystal-claire", "name": "Crystal Claire Cosmetics", "website": None, "location": "Gurugram / Hybrid", "description": "D2C consumer brand", "source": "B",
     "roles": [{"role_id": "frontend", "title": "Frontend Development Intern", "skills": ["Modern frontend stack", "Responsive UI", "Core Web Vitals & performance optimization"], "requirement": "Strong CSS layout skills, mobile responsiveness, and page-speed awareness."}]},
    {"id": "athod", "name": "ATHOD TECH", "website": "https://athodtech.com", "location": "Remote", "description": "Web & software solutions startup", "source": "B",
     "roles": [{"role_id": "frontend", "title": "Frontend Development Intern", "skills": ["JavaScript (ES6+)", "React", "REST API integration", "Git"], "requirement": "6-month availability + 1–2 working web apps showing state management and API calls."}]},
    # ---- PDF B: Backend & Full-Stack ----
    {"id": "flytbase", "name": "FlytBase", "website": "https://www.flytbase.com", "location": "Pune (Onsite)", "description": "Enterprise drone autonomy software", "source": "B",
     "roles": [{"role_id": "backend", "title": "Backend Intern", "skills": ["Backend APIs", "Node.js / Python", "Cloud & systems fundamentals"], "requirement": "Strong CS fundamentals, clean Git history, and real backend/API projects."}]},
    {"id": "kodo", "name": "Kodo Technologies", "website": "https://www.kodo.com", "location": "Mumbai", "description": "B2B corporate spend & fintech startup", "source": "B",
     "roles": [{"role_id": "backend", "title": "Backend Intern", "skills": ["Backend development", "REST APIs", "Databases", "Git"], "requirement": "Understanding of HTTP/REST architecture, database schemas, and debugging."}]},
    {"id": "richpanel", "name": "Richpanel", "website": "https://www.richpanel.com", "location": "Bengaluru / Remote", "description": "AI customer support SaaS for e-commerce", "source": "B",
     "roles": [{"role_id": "fullstack", "title": "Full-Stack Intern", "skills": ["Node.js / JavaScript", "React", "APIs", "Databases"], "requirement": "High ownership, fast debugging, and full-stack project deployment."}]},
    {"id": "cashkaro", "name": "CashKaro", "website": "https://cashkaro.com", "location": "Gurugram / Hybrid", "description": "Cashback & coupons consumer platform", "source": "A+B",
     "process": ["CV Screening (graduation, projects, GitHub).", "HR Call (internship availability, communication).", "Online Test (Mettl platform: aptitude, basics).",
                 "Technical Round 1 (onsite; project walkthrough, React/Node basics, debugging questions).", "Final Machine Test (onsite coding test with live problems; details not given)."],
     "evidence": "Candidate-reported (Glassdoor, Dec 2025). Process labelled “average” difficulty.",
     "roles": [{"role_id": "fullstack", "title": "MERN (React.js/Node.js) Developer Intern", "skills": ["MERN Stack (MongoDB, Express, React, Node.js)", "or AWS DevOps"], "requirement": "Working full-stack CRUD/auth project and database query basics."}]},
    {"id": "amber", "name": "amber (amberstudent)", "website": "https://amberstudent.com", "location": "Pune", "description": "Global student housing marketplace", "source": "B",
     "roles": [{"role_id": "backend", "title": "Backend / Full-Stack Intern", "skills": ["Web dev concepts", "APIs", "Databases", "Python / JS"], "requirement": "Coursework or personal projects demonstrating APIs, databases, and product engineering interest."}]},
    {"id": "kit-poppop", "name": "KIT Intellect / PopPop Labs", "website": None, "location": "Pune (Hybrid)", "description": "Early-stage software & digital product startups", "source": "B",
     "roles": [{"role_id": "fullstack", "title": "Backend / Full-Stack Intern", "skills": ["Java or Node.js/Express", "SQL/Postgres", "REST API integration"], "requirement": "Ability to connect frontend interfaces with backend APIs and resolve bugs."}]},
    # ---- PDF A only ----
    {"id": "postman", "name": "Postman", "website": "https://www.postman.com", "location": "Global (Tech HQ in Bangalore, India)", "description": "API platform — product software company", "source": "A",
     "process": ["Online Assessment: 3 coding problems (standard algorithms) + MCQs (CS fundamentals) + SQL tasks.",
                 "Interviews: project/tech-stack deep dive and fundamentals (OS, Networks, DBMS); one account lists 3 rounds (project discussion, array-list/OOP design, code optimization/scalability)."],
     "evidence": "Candidate-reported (Medium blog by a hired intern, Jan 2024). Data quality: High.",
     "roles": [{"role_id": "fullstack", "title": "Software Engineer Intern (Front/Back/Full Stack)", "skills": ["Algorithms (matrix DP, subarrays)", "Data Structures (arrays, lists)", "CS Fundamentals (OS, CN, DB)"], "requirement": "Reported OA: coding problems, CS-fundamentals MCQs and SQL tasks."}]},
    {"id": "infilect", "name": "Infilect", "website": "https://www.infilect.com", "location": "Bengaluru", "description": "AI / Computer Vision startup (image recognition)", "source": "A",
     "process": ["Assignment: “Build an AI pipeline” or computer-vision project.", "Technical interviews on the assignment and computer-vision basics.", "Senior rounds: CTO and HR."],
     "evidence": "Candidate-reported (Glassdoor, Apr 2025). Interview labelled “average” difficulty. Data quality: Medium.",
     "roles": [{"role_id": "backend", "title": "Backend Engineer Intern / AI Engineer Intern (CV focus)", "skills": ["Machine Learning (softmax)", "Algorithms", "Math", "Computer Vision"], "requirement": "Reported: AI pipeline assignment plus fundamentals interviews."}]},
    {"id": "mhtechin", "name": "MHTECHIN", "website": "https://www.mhtechin.com", "location": "Pune, India", "description": "Small software firm (services / AI products)", "source": "A",
     "process": ["Software Engineer (Jan 2024): technical test → Java/OOP interview → HR.", "Full-Stack (Mar 2024): round included web concepts.", "Gen-AI Intern: resume shortlisting → online test → 4 technical interviews (no questions provided)."],
     "evidence": "Candidate-reported (Glassdoor, 2024–2026). Data quality: Moderate.",
     "roles": [{"role_id": "backend", "title": "Software Engineer Intern", "skills": ["Java", "OOP", "General coding test"], "requirement": "Reported: technical test, then Java/OOP interview."},
               {"role_id": "fullstack", "title": "Full-Stack Web Developer Intern", "skills": ["Web concepts", "JavaScript (callbacks)"], "requirement": "Reported: web-concepts round."}]},
    {"id": "solera", "name": "Solera", "website": "https://www.solera.com", "location": "Global (Texas HQ, India branch)", "description": "Auto insurance SaaS — large software company (not a startup)", "source": "A",
     "process": ["Recruiter phone screen.", "Online cognitive test (~30 min).", "Technical interview with hiring manager (live API coding problem).", "Take-home technical assignment (6 questions, ~10-page write-up).", "Onsite panel interview."],
     "evidence": "Candidate-reported (Glassdoor, Oct 2026), for an experienced Implementation Consultant role. No verbatim questions were given, so ProofPath lists no Solera questions.",
     "roles": [{"role_id": "backend", "title": "Developer Intern / Tech roles (process reported for experienced roles)", "skills": ["System design/API", "Coding", "Aptitude"], "requirement": "Multi-stage process with a live API coding problem and a long take-home."}]},
]

GUIDE_TARGETS = {
    "data-analyst": ["privado", "ekovits", "careernaksha", "razorpay", "zepto", "meesho"],
    "uiux": ["onecard", "qurovo", "accesco", "whatfix"],
    "frontend": ["flitzoom", "ayur-ai", "crystal-claire", "athod"],
    "backend": ["flytbase", "kodo", "richpanel", "cashkaro", "amber", "kit-poppop"],
}
