"""Predefined learning modules (task templates) per skill, verified resources, and
role-specific mini-projects. Shared by every career role — only the rubric decides
which modules a student receives.

Template tuple: (topic, objective, exercise, deliverable, minutes). Index = stage:
0 Foundations · 1 Core · 2 Applied · 3 Advanced.
"""

STAGES = ["Foundations", "Core", "Applied", "Advanced"]

MODULES: dict[str, list[tuple[str, str, str, str, int]]] = {
    "html": [
        ("Semantic HTML structure", "Structure pages with landmarks and a correct heading order.", "Mark up a personal profile page using header, nav, main, section and footer.", "profile.html passing the W3C validator", 60),
        ("Accessible forms & media", "Build forms with labels, input types and validation attributes.", "Create a contact form with labelled fields and required-field validation.", "Accessible contact form page", 75),
        ("Accessibility & SEO audit", "Find and fix accessibility and SEO issues in real pages.", "Run Lighthouse on your pages and fix every accessibility warning.", "Before/after Lighthouse report", 75),
        ("Advanced semantics & ARIA", "Use ARIA only where native HTML is not enough.", "Build an accessible tabs component with correct roles and keyboard support.", "Keyboard-accessible tabs demo", 90),
    ],
    "css": [
        ("Box model, colour & typography", "Control spacing, colour and type with the box model.", "Style your profile page with a consistent colour and type scale.", "Styled profile page", 60),
        ("Flexbox layouts", "Align and distribute elements with Flexbox.", "Build a navigation bar and card row with Flexbox.", "Navbar and card row component", 75),
        ("CSS Grid & custom properties", "Create two-dimensional layouts and reusable design tokens.", "Recreate a dashboard layout using Grid and CSS variables.", "Dashboard layout page", 90),
        ("Scalable CSS & transitions", "Organise styles for larger projects and add purposeful motion.", "Refactor a page into reusable classes and add hover transitions.", "Refactored stylesheet with notes", 90),
    ],
    "javascript": [
        ("Variables, types & functions", "Use let/const, data types and reusable functions.", "Write a tip calculator using pure functions.", "tip-calculator.js with test cases", 75),
        ("Arrays, objects & DOM events", "Transform data with array methods and respond to user actions.", "Build an interactive to-do list without libraries.", "Working to-do list app", 90),
        ("Async JavaScript & Fetch", "Handle Promises, async/await and errors.", "Load data from a public API with loading and error states.", "API data viewer page", 90),
        ("Modules, closures & debugging", "Write modular code and debug with DevTools.", "Split your to-do app into ES modules and fix bugs using breakpoints.", "Modular to-do app repository", 90),
    ],
    "react": [
        ("Components, JSX & props", "Split user interfaces into small reusable components.", "Rebuild a profile card as reusable React components.", "Component-based profile card", 75),
        ("State, events & forms", "Manage changing data with useState and controlled inputs.", "Build a form with a live preview using controlled inputs.", "Live-preview form", 90),
        ("Effects & data fetching", "Fetch data with useEffect and handle loading and errors.", "Show a filterable list loaded from a REST API.", "Filterable API list app", 90),
        ("Custom hooks & routing", "Reuse logic with custom hooks and add multi-page routing.", "Create a useFetch hook and add routing with React Router.", "Multi-page React app", 105),
    ],
    "responsive": [
        ("Mobile-first thinking", "Design for small screens first using the viewport meta tag.", "Convert a fixed-width page into a mobile-first layout.", "Mobile-first page", 60),
        ("Media queries & fluid units", "Adapt layouts with breakpoints, rem and percentages.", "Make a card gallery adapt across three breakpoints.", "Responsive gallery", 75),
        ("Responsive images & fluid grids", "Serve the right image size and build fluid grids.", "Add srcset images and a fluid grid to your gallery.", "Optimised responsive gallery", 75),
        ("Cross-device testing", "Test and fix layouts at real device sizes.", "Test a project in DevTools device mode and fix every overflow.", "Device test checklist", 60),
    ],
    "rest-apis": [
        ("HTTP & JSON basics", "Understand requests, responses, status codes and JSON.", "Inspect API calls in the DevTools Network tab on three websites.", "Notes on methods and status codes", 60),
        ("Consuming APIs with fetch", "Request JSON data and handle errors.", "Build a page that searches a public API and shows results.", "API search page", 75),
        ("CRUD & request design", "Use GET, POST, PUT and DELETE correctly.", "Create, update and delete records against a practice API.", "CRUD demo with request log", 90),
        ("Pagination, auth headers & errors", "Work with query parameters, tokens and error responses.", "Add pagination and an auth header to your API client.", "Paginated API client", 90),
    ],
    "git": [
        ("Git basics & first repository", "Track changes with commits and publish to GitHub.", "Create a repository, make five meaningful commits and push to GitHub.", "Public GitHub repository", 45),
        ("Branches & pull requests", "Develop features on branches and merge via pull requests.", "Add a feature on a branch and merge it through a pull request.", "Merged pull request", 60),
        ("Merge conflicts & collaboration", "Resolve conflicts and review others' code.", "Create and resolve a merge conflict, then review a classmate's PR.", "Conflict resolution notes", 60),
        ("Clean history & README craft", "Write clear commits and professional READMEs.", "Rewrite a project README with setup steps, screenshots and tech stack.", "Polished README", 60),
    ],
    "nodejs": [
        ("Node.js runtime & npm", "Run JavaScript on the server and manage packages.", "Write a CLI script that reads a JSON file and prints a summary.", "CLI script in a repository", 60),
        ("Modules & the file system", "Organise code into modules and work with files.", "Build a notes CLI that saves notes to a file.", "Notes CLI", 75),
        ("Async patterns & streams", "Use async/await, events and streams on the server.", "Process a large CSV file with streams.", "Stream processing script", 90),
        ("Configuration & error handling", "Configure apps with environment variables and handle failures.", "Add .env configuration and central error handling to a Node app.", "Configurable Node app", 75),
    ],
    "express": [
        ("Express setup & routing", "Create a server and define routes.", "Build an Express server with three GET routes.", "Running Express server", 60),
        ("Middleware & request handling", "Use middleware for parsing, logging and validation.", "Add JSON parsing, request logging and input validation.", "Middleware-enabled API", 75),
        ("REST API with Express", "Implement full CRUD endpoints.", "Build a tasks API with create, read, update and delete.", "Tasks REST API", 90),
        ("Project structure & error middleware", "Organise routes and controllers with central error handling.", "Refactor your API into routes and controllers with an error handler.", "Structured API repository", 90),
    ],
    "mongodb": [
        ("Documents & collections", "Understand the document model and basic CRUD.", "Create a database and insert, find, update and delete documents.", "CRUD query notes", 60),
        ("Queries, filters & indexes", "Write filtered queries and add indexes.", "Query a sample dataset with filters, sorting and an index.", "Query cheat sheet", 75),
        ("Schema design & relationships", "Model data with embedding and references.", "Design schemas for a blog with users, posts and comments.", "Schema diagram", 75),
        ("Aggregation pipelines", "Summarise data with the aggregation framework.", "Write aggregations for top posts and comment counts.", "Aggregation scripts", 90),
    ],
    "authentication": [
        ("Authentication concepts", "Understand authentication vs authorisation, sessions and tokens.", "Diagram the login flow of an app you use daily.", "Auth flow diagram", 60),
        ("Password hashing & login", "Store passwords safely with hashing.", "Add sign-up and login with bcrypt to an Express API.", "Login API", 90),
        ("Tokens & protected routes", "Issue tokens and protect routes with middleware.", "Protect your tasks API so users only see their own tasks.", "Protected API", 90),
        ("Security best practices", "Apply OWASP guidance to authentication flows.", "Add rate limiting and input validation to your login route.", "Security checklist", 75),
    ],
    "database-management": [
        ("Data modelling basics", "Identify entities, fields and relationships.", "Model a library system with entities and relationships.", "Entity-relationship diagram", 60),
        ("SQL vs NoSQL", "Choose the right database for a use case.", "Store the same data as SQL tables and as MongoDB documents and compare.", "Comparison write-up", 60),
        ("Indexing & performance", "Use indexes and query plans to speed up queries.", "Measure a slow query, add an index and compare timings.", "Performance notes", 75),
        ("Backups, migrations & integrity", "Keep data safe and evolve schemas.", "Write a migration script and a backup/restore checklist.", "Migration script and checklist", 75),
    ],
    "excel": [
        ("Excel basics & formulas", "Enter data and use SUM, AVERAGE and IF.", "Build a monthly budget sheet with formulas.", "Budget workbook", 60),
        ("Lookups & conditional logic", "Combine data with XLOOKUP and nested conditions.", "Join two sales tables with XLOOKUP.", "Lookup workbook", 75),
        ("PivotTables & charts", "Summarise data with PivotTables and charts.", "Create a PivotTable sales summary with a chart.", "Pivot report", 75),
        ("Dashboards & data validation", "Build interactive dashboards with slicers.", "Build a one-page sales dashboard with slicers.", "Excel dashboard", 90),
    ],
    "sql": [
        ("SELECT, WHERE & ORDER BY", "Retrieve, filter and sort rows.", "Answer ten questions on a sample database with basic queries.", "Query file", 60),
        ("Aggregations & GROUP BY", "Summarise data with COUNT, SUM and GROUP BY.", "Calculate sales per region and month.", "Aggregation queries", 75),
        ("JOINs & subqueries", "Combine tables and nest queries.", "Join customers, orders and products to find top customers.", "Join queries", 90),
        ("Window functions & CTEs", "Rank and compare rows with window functions.", "Compute running totals and rankings with window functions.", "Advanced query file", 90),
    ],
    "python": [
        ("Python basics", "Use variables, lists, loops and functions.", "Write a script that analyses a list of exam scores.", "scores.py", 60),
        ("Files & data structures", "Read CSV files and use dictionaries.", "Read a CSV and compute totals per category.", "CSV summary script", 75),
        ("pandas fundamentals", "Load, filter and group data with pandas.", "Explore a public dataset with pandas in a notebook.", "Exploration notebook", 90),
        ("Reusable analysis scripts", "Write functions and modules for repeatable analysis.", "Turn your notebook into a reusable script with functions.", "Analysis script repository", 90),
    ],
    "statistics": [
        ("Descriptive statistics", "Calculate mean, median, mode and spread.", "Summarise a dataset's central tendency and variability.", "Summary statistics sheet", 60),
        ("Distributions & probability", "Understand the normal distribution and basic probability.", "Plot a histogram and describe its distribution.", "Distribution notes", 75),
        ("Correlation & sampling", "Measure relationships and understand samples.", "Calculate correlations between variables in a dataset.", "Correlation analysis", 75),
        ("Hypothesis testing", "Test ideas with t-tests and p-values.", "Analyse a sample A/B test dataset.", "A/B test report", 90),
    ],
    "data-cleaning": [
        ("Spotting data quality issues", "Identify missing, duplicate and inconsistent data.", "List every quality issue in a messy sample dataset.", "Data quality log", 60),
        ("Missing values & duplicates", "Fix gaps and duplicates with clear rules.", "Clean missing values and duplicates with pandas or Excel.", "Cleaned dataset", 75),
        ("Standardising formats", "Fix dates, text and category values.", "Standardise dates, names and categories in a dataset.", "Standardised dataset", 75),
        ("Repeatable cleaning pipeline", "Document and automate cleaning steps.", "Write a cleaning script with a step-by-step log.", "Cleaning pipeline script", 90),
    ],
    "data-visualization": [
        ("Choosing the right chart", "Match chart types to the question being asked.", "Redraw three misleading charts correctly.", "Chart makeover slides", 60),
        ("Charts with Python", "Create bar, line and scatter plots.", "Plot sales trends with Matplotlib or Seaborn.", "Chart notebook", 75),
        ("Storytelling with data", "Highlight insights with titles, colour and annotations.", "Build a three-chart story answering one business question.", "Data story", 75),
        ("Dashboard design", "Combine charts into a clear dashboard.", "Sketch and build a KPI dashboard layout.", "Dashboard mock-up", 90),
    ],
    "power-bi": [
        ("Power BI interface & data import", "Load data and build your first visuals.", "Import a CSV and create three visuals.", "First Power BI report", 60),
        ("Power Query transformations", "Clean and shape data in Power Query.", "Clean a sales dataset with Power Query steps.", "Transformed dataset", 75),
        ("Data modelling & DAX", "Relate tables and write basic DAX measures.", "Build a star schema with total and average sales measures.", "Modelled report", 90),
        ("Interactive dashboards", "Add slicers and drill-through, then publish.", "Publish an interactive sales dashboard.", "Interactive dashboard", 90),
    ],
    "figma": [
        ("Figma interface & frames", "Navigate Figma, frames and basic shapes.", "Recreate a simple mobile login screen.", "Login screen frame", 60),
        ("Auto Layout & constraints", "Build flexible layouts with Auto Layout.", "Build a responsive card and button with Auto Layout.", "Auto Layout components", 75),
        ("Components & variants", "Create reusable components with variants.", "Build a button set with size and state variants.", "Component library page", 90),
        ("Styles & developer handoff", "Organise styles and prepare files for developers.", "Create colour/text styles and annotate a screen for handoff.", "Handoff-ready file", 90),
    ],
    "ui-design": [
        ("Visual hierarchy & typography", "Guide attention with size, weight and spacing.", "Redesign a cluttered screen using clear hierarchy.", "Before/after screen", 60),
        ("Colour, contrast & spacing", "Apply accessible colour and consistent spacing.", "Create a colour palette and an 8-point spacing scale.", "Style guide page", 75),
        ("Layout grids & UI patterns", "Use grids and common UI patterns.", "Design a dashboard screen on a 12-column grid.", "Dashboard design", 90),
        ("High-fidelity UI", "Produce polished, production-quality screens.", "Design three high-fidelity screens for a mobile app.", "High-fidelity screens", 90),
    ],
    "ux-research": [
        ("Research goals & methods", "Choose the right research method for a question.", "Write a research plan for a student app.", "Research plan", 60),
        ("User interviews", "Plan and run unbiased interviews.", "Interview three people and summarise key quotes.", "Interview notes", 90),
        ("Synthesis & personas", "Turn findings into insights and personas.", "Create an affinity map and one persona.", "Persona and affinity map", 75),
        ("Journey maps & problem statements", "Map experiences and define the problem.", "Build a journey map and write how-might-we statements.", "Journey map", 75),
    ],
    "wireframing": [
        ("Low-fidelity sketching", "Explore layout ideas quickly on paper.", "Sketch six layout options for a home screen.", "Sketch sheet", 45),
        ("Digital wireframes", "Create grey-box wireframes in Figma.", "Wireframe a three-screen sign-up flow.", "Wireframe flow", 75),
        ("Information architecture", "Organise content and navigation.", "Create a sitemap and wireframe the main navigation.", "Sitemap and wireframes", 75),
        ("Annotated wireframes", "Communicate behaviour with annotations.", "Annotate wireframes with interactions and edge cases.", "Annotated wireframes", 60),
    ],
    "prototyping": [
        ("Clickable prototypes", "Link frames into a clickable flow.", "Prototype your sign-up flow in Figma.", "Clickable prototype", 60),
        ("Interactions & transitions", "Add overlays and animated transitions.", "Add a modal and animated transitions to your prototype.", "Interactive prototype", 75),
        ("Interactive components", "Prototype component states.", "Build a toggle and a dropdown with interactive components.", "Interactive components", 75),
        ("End-to-end prototypes", "Prototype a complete task for testing.", "Prototype a full booking flow ready for usability testing.", "Test-ready prototype", 90),
    ],
    "usability-testing": [
        ("Usability testing basics", "Understand test goals, tasks and success metrics.", "Write five test tasks for an app you use.", "Test task list", 45),
        ("Running moderated tests", "Facilitate sessions without leading participants.", "Run three usability sessions on your prototype.", "Session notes", 90),
        ("Analysing findings", "Prioritise issues by severity.", "Rate each issue by severity and propose fixes.", "Findings report", 75),
        ("Iterating on results", "Turn findings into design changes.", "Redesign the top three problem screens and retest.", "Iteration report", 90),
    ],
    "design-principles": [
        ("Core design principles", "Apply contrast, alignment, repetition and proximity.", "Critique three apps against these principles.", "Critique notes", 45),
        ("Usability heuristics", "Evaluate interfaces with Nielsen's ten heuristics.", "Run a heuristic evaluation of a website.", "Heuristic evaluation", 75),
        ("Laws of UX", "Use psychology-based principles such as Hick's and Fitts's laws.", "Apply three Laws of UX to improve one screen.", "Annotated redesign", 60),
        ("Accessibility in design", "Design inclusive interfaces that meet WCAG.", "Check a design for contrast, target size and focus order.", "Accessibility checklist", 75),
    ],
}

# Verified official / well-known learning resources (no invented URLs).
RESOURCES: dict[str, list[tuple[str, str]]] = {
    "html": [("MDN Web Docs: HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML"), ("web.dev: Learn HTML", "https://web.dev/learn/html")],
    "css": [("MDN Web Docs: CSS", "https://developer.mozilla.org/en-US/docs/Web/CSS"), ("web.dev: Learn CSS", "https://web.dev/learn/css")],
    "javascript": [("MDN JavaScript Guide", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"), ("The Modern JavaScript Tutorial", "https://javascript.info/")],
    "react": [("React Docs: Learn React", "https://react.dev/learn"), ("React API Reference", "https://react.dev/reference/react")],
    "responsive": [("web.dev: Learn Responsive Design", "https://web.dev/learn/design"), ("MDN: Using media queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries")],
    "rest-apis": [("MDN: Using the Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"), ("MDN: HTTP overview", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview")],
    "git": [("Pro Git book", "https://git-scm.com/book/en/v2"), ("GitHub Docs: Get started", "https://docs.github.com/en/get-started")],
    "nodejs": [("Node.js: Learn", "https://nodejs.org/en/learn"), ("npm Docs", "https://docs.npmjs.com/")],
    "express": [("Express: Getting started", "https://expressjs.com/en/starter/installing.html"), ("Express: Routing guide", "https://expressjs.com/en/guide/routing.html")],
    "mongodb": [("MongoDB Manual", "https://www.mongodb.com/docs/manual/"), ("MongoDB University", "https://learn.mongodb.com/")],
    "authentication": [("OWASP Authentication Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html"), ("Introduction to JSON Web Tokens", "https://jwt.io/introduction")],
    "database-management": [("MongoDB: Data Modeling", "https://www.mongodb.com/docs/manual/data-modeling/"), ("PostgreSQL Tutorial", "https://www.postgresql.org/docs/current/tutorial.html")],
    "excel": [("Microsoft Excel help & learning", "https://support.microsoft.com/en-us/excel")],
    "sql": [("SQLBolt interactive lessons", "https://sqlbolt.com/"), ("PostgreSQL Tutorial", "https://www.postgresql.org/docs/current/tutorial.html")],
    "python": [("The Python Tutorial", "https://docs.python.org/3/tutorial/"), ("pandas: Getting started", "https://pandas.pydata.org/docs/getting_started/index.html")],
    "statistics": [("Khan Academy: Statistics & probability", "https://www.khanacademy.org/math/statistics-probability")],
    "data-cleaning": [("pandas: Working with missing data", "https://pandas.pydata.org/docs/user_guide/missing_data.html")],
    "data-visualization": [("Matplotlib tutorials", "https://matplotlib.org/stable/tutorials/index.html"), ("Seaborn tutorial", "https://seaborn.pydata.org/tutorial.html")],
    "power-bi": [("Power BI documentation", "https://learn.microsoft.com/en-us/power-bi/"), ("Power BI fundamentals", "https://learn.microsoft.com/en-us/power-bi/fundamentals/")],
    "figma": [("Figma Help Center", "https://help.figma.com/hc/en-us")],
    "ui-design": [("Material Design 3", "https://m3.material.io/"), ("Apple Human Interface Guidelines", "https://developer.apple.com/design/human-interface-guidelines/")],
    "ux-research": [("NN/g: Which UX research methods", "https://www.nngroup.com/articles/which-ux-research-methods/")],
    "wireframing": [("Figma Help Center", "https://help.figma.com/hc/en-us")],
    "prototyping": [("Figma: Guide to prototyping", "https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma")],
    "usability-testing": [("NN/g: Usability Testing 101", "https://www.nngroup.com/articles/usability-testing-101/")],
    "design-principles": [("NN/g: 10 Usability Heuristics", "https://www.nngroup.com/articles/ten-usability-heuristics/"), ("Laws of UX", "https://lawsofux.com/")],
}

# Role mini-projects: weekly deliverables for weeks 1-3 and a 5-day capstone for week 4.
# Capstone tuple: (topic, objective, exercise, deliverable, minutes, skill_id)
ROLE_PROJECTS: dict[str, dict] = {
    "frontend": {
        "weekly": ["Responsive personal portfolio landing page", "Interactive quiz app in vanilla JavaScript", "React book-search app using a public API"],
        "capstone": "Job-application tracker (React)",
        "capstone_tasks": [
            ("Plan the tracker & component tree", "Turn an idea into pages, components and data.", "Sketch the screens and list every component and its props.", "Project plan and component map", 60, "react"),
            ("Build the core features", "Implement add, edit and delete flows.", "Build the application list and form with React state.", "Working CRUD interface", 120, "react"),
            ("Connect data & persist it", "Combine API data with browser storage.", "Load starter data with fetch and save changes to localStorage.", "Persistent tracker", 90, "rest-apis"),
            ("Polish: responsive & accessible", "Make the app work for every user and screen.", "Test on three screen sizes and fix contrast and keyboard issues.", "Accessibility and device checklist", 75, "responsive"),
            ("Deploy & document", "Publish your work as proof of skill.", "Deploy to a free host and write a README with screenshots.", "Live URL and README", 60, "git"),
        ],
    },
    "backend": {
        "weekly": ["Notes CLI and JSON file store in Node.js", "Tasks REST API with Express", "Authenticated tasks API backed by MongoDB"],
        "capstone": "Library management REST API",
        "capstone_tasks": [
            ("Design the API & data model", "Plan resources, endpoints and collections.", "Write the endpoint list and MongoDB schemas for books, members and loans.", "API design document", 60, "database-management"),
            ("Build CRUD endpoints", "Implement books and members endpoints.", "Build Express routes and controllers with validation.", "CRUD endpoints", 120, "express"),
            ("Add authentication", "Protect librarian-only actions.", "Add login and protect create/update/delete routes.", "Protected API", 90, "authentication"),
            ("Loans logic & queries", "Implement borrowing rules with efficient queries.", "Add loan/return endpoints and an overdue-books query with an index.", "Loans feature", 90, "mongodb"),
            ("Document & publish", "Make your API easy for others to use.", "Write a README with endpoint examples and push to GitHub.", "Documented repository", 60, "git"),
        ],
    },
    "fullstack": {
        "weekly": ["Responsive static site with interactive JavaScript", "React front end consuming a public API", "Express + MongoDB REST API for your React app"],
        "capstone": "Full-stack expense tracker (React + Express + MongoDB)",
        "capstone_tasks": [
            ("Plan the full-stack architecture", "Define screens, endpoints and data.", "Draw the flow from React components to API routes to collections.", "Architecture diagram", 60, "rest-apis"),
            ("Build the API", "Implement expense CRUD endpoints.", "Build Express routes backed by MongoDB.", "Working API", 120, "express"),
            ("Build the React interface", "Create list, form and summary views.", "Build the UI with React state and components.", "Working interface", 120, "react"),
            ("Connect front end and back end", "Wire the UI to your API with error handling.", "Replace mock data with real API calls and handle loading and errors.", "Integrated app", 90, "javascript"),
            ("Deploy & document", "Publish your full-stack project.", "Deploy both parts and write a README with architecture notes.", "Live app and README", 60, "git"),
        ],
    },
    "data-analyst": {
        "weekly": ["Cleaned sales workbook with PivotTable summary", "SQL analysis of a retail dataset", "Python notebook exploring and visualising a public dataset"],
        "capstone": "End-to-end sales performance dashboard",
        "capstone_tasks": [
            ("Define questions & gather data", "Frame business questions and find a dataset.", "Write five business questions and download a public sales dataset.", "Analysis brief", 60, "statistics"),
            ("Clean & prepare the data", "Produce an analysis-ready dataset.", "Clean the dataset and document every step.", "Cleaned dataset and log", 90, "data-cleaning"),
            ("Analyse with SQL", "Answer the questions with queries.", "Write SQL queries that answer each business question.", "Query file with answers", 90, "sql"),
            ("Build the dashboard", "Present findings interactively.", "Build a Power BI dashboard with KPIs and slicers.", "Interactive dashboard", 120, "power-bi"),
            ("Write the insight report", "Communicate findings to decision-makers.", "Write a one-page report with three insights and recommendations.", "Insight report", 60, "data-visualization"),
        ],
    },
    "uiux": {
        "weekly": ["Heuristic evaluation and redesign of an existing app", "Research-backed persona and journey map", "Wireframes and clickable prototype of a student app"],
        "capstone": "UX case study: campus event app",
        "capstone_tasks": [
            ("Research & define the problem", "Understand users and frame the problem.", "Interview three students and write a problem statement.", "Research summary", 75, "ux-research"),
            ("Wireframe the key flows", "Structure the core screens.", "Wireframe the browse, details and booking flows.", "Wireframes", 75, "wireframing"),
            ("Design high-fidelity screens", "Apply your visual design system.", "Design the key screens in Figma using components.", "High-fidelity screens", 120, "figma"),
            ("Prototype & test", "Validate the design with users.", "Build a prototype and run three usability sessions.", "Test findings", 90, "usability-testing"),
            ("Write the case study", "Present your process as portfolio proof.", "Write a case study covering research, design decisions and results.", "Portfolio case study", 75, "design-principles"),
        ],
    },
}
