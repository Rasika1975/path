"""Curated, editable skill requirement rubrics — one per career role.

These defaults are seeded into the `skill_requirements` collection at startup ONLY when a
role is missing, so edits made in MongoDB are preserved. The engine always reads the
rubric from MongoDB.
"""

LEVELS = ["none", "beginner", "intermediate", "advanced"]
LEVEL_LABEL = {"none": "No Experience", "beginner": "Beginner", "intermediate": "Intermediate", "advanced": "Advanced"}
LEVEL_SCORE = {"none": 0, "beginner": 35, "intermediate": 70, "advanced": 100}

SKILL_NAMES = {
    "html": "HTML", "css": "CSS", "javascript": "JavaScript", "react": "React",
    "responsive": "Responsive Design", "rest-apis": "REST APIs", "git": "Git/GitHub",
    "nodejs": "Node.js", "express": "Express.js", "mongodb": "MongoDB",
    "authentication": "Authentication", "database-management": "Database Management",
    "excel": "Excel", "sql": "SQL", "python": "Python", "statistics": "Statistics",
    "data-cleaning": "Data Cleaning", "data-visualization": "Data Visualization", "power-bi": "Power BI",
    "figma": "Figma", "ui-design": "UI Design", "ux-research": "UX Research", "wireframing": "Wireframing",
    "prototyping": "Prototyping", "usability-testing": "Usability Testing", "design-principles": "Design Principles",
}

SKILL_WHY = {
    "html": "Every web page starts with HTML; clean, semantic markup is the first thing reviewers check.",
    "css": "Recruiters judge frontend work visually first — layout and styling skills make projects look professional.",
    "javascript": "JavaScript powers every interactive feature and is the core of most web technical interviews.",
    "react": "React is the most requested frontend library in web internship listings.",
    "responsive": "Most users browse on phones; employers expect every interface to work on any screen.",
    "rest-apis": "Real applications load and save data through APIs; connecting systems to data is an everyday intern task.",
    "git": "Every team uses Git, and a clean GitHub profile doubles as your public portfolio.",
    "nodejs": "Node.js lets you build servers with JavaScript and is common in startup and product teams.",
    "express": "Express is the most widely used Node.js framework for building REST APIs.",
    "mongodb": "MongoDB is a popular database for JavaScript stacks and appears in many backend roles.",
    "authentication": "Almost every product needs secure login; mistakes here are costly, so employers value it highly.",
    "database-management": "Well-designed data keeps apps fast and correct; interns are often asked to model and query data.",
    "excel": "Excel remains the most common tool for quick analysis in every business team.",
    "sql": "SQL is the number-one skill listed in data analyst job descriptions.",
    "python": "Python automates analysis and handles data too large or messy for spreadsheets.",
    "statistics": "Statistics lets you draw trustworthy conclusions instead of guessing from charts.",
    "data-cleaning": "Analysts spend much of their time cleaning data; clean inputs produce reliable insights.",
    "data-visualization": "Insights only matter if decision-makers understand them; visuals make findings clear.",
    "power-bi": "Power BI is a leading business intelligence tool used to share dashboards across companies.",
    "figma": "Figma is the industry-standard design tool; fluency is expected from day one.",
    "ui-design": "Strong visual design makes products trustworthy and easy to use.",
    "ux-research": "Research ensures you design for real user needs rather than assumptions.",
    "wireframing": "Wireframes let teams agree on structure before investing in visual design.",
    "prototyping": "Prototypes let you test ideas with users before anything is built.",
    "usability-testing": "Testing proves your design works and anchors every strong UX case study.",
    "design-principles": "Principles give you a shared language to justify design decisions to a team.",
}


def _skills(*items: tuple[str, str, int]) -> list[dict]:
    return [
        {"id": sid, "name": SKILL_NAMES[sid], "required_level": lvl, "weight": w, "why": SKILL_WHY[sid]}
        for sid, lvl, w in items
    ]


DEFAULT_RUBRICS: list[dict] = [
    {
        "id": "frontend", "name": "Frontend Developer Intern",
        "description": "Builds responsive, interactive user interfaces for the web.",
        "skills": _skills(("html", "advanced", 85), ("css", "advanced", 85), ("javascript", "advanced", 90),
                          ("react", "intermediate", 80), ("responsive", "intermediate", 80),
                          ("rest-apis", "intermediate", 75), ("git", "intermediate", 75)),
    },
    {
        "id": "backend", "name": "Backend Developer Intern",
        "description": "Builds APIs, server logic and databases that power applications.",
        "skills": _skills(("nodejs", "advanced", 90), ("express", "advanced", 85), ("rest-apis", "advanced", 85),
                          ("mongodb", "intermediate", 80), ("authentication", "intermediate", 80),
                          ("database-management", "intermediate", 75), ("git", "intermediate", 75)),
    },
    {
        "id": "fullstack", "name": "Full Stack Developer Intern",
        "description": "Works across the interface, API and database of web applications.",
        "skills": _skills(("html", "intermediate", 70), ("css", "intermediate", 70), ("javascript", "advanced", 90),
                          ("react", "intermediate", 85), ("nodejs", "intermediate", 80), ("express", "intermediate", 80),
                          ("mongodb", "intermediate", 75), ("rest-apis", "intermediate", 80), ("git", "intermediate", 75)),
    },
    {
        "id": "data-analyst", "name": "Data Analyst Intern",
        "description": "Turns raw data into clear insights, reports and dashboards.",
        "skills": _skills(("excel", "advanced", 80), ("sql", "advanced", 90), ("python", "intermediate", 80),
                          ("statistics", "intermediate", 80), ("data-cleaning", "intermediate", 85),
                          ("data-visualization", "intermediate", 80), ("power-bi", "intermediate", 75)),
    },
    {
        "id": "uiux", "name": "UI/UX Designer Intern",
        "description": "Researches user needs and designs usable, attractive interfaces.",
        "skills": _skills(("figma", "advanced", 90), ("ui-design", "advanced", 85), ("ux-research", "intermediate", 80),
                          ("wireframing", "intermediate", 80), ("prototyping", "intermediate", 80),
                          ("usability-testing", "intermediate", 75), ("design-principles", "intermediate", 80)),
    },
]
