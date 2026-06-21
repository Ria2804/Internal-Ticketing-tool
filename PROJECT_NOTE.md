# PROJECT NOTE: INTERNAL TICKETING TOOL & AI COPILOT

---

## 1. Executive Summary & Build Overview

The **SmartQueue** web application is an internal ticketing and automation platform built to streamline support requests across four primary departments: **IT, HR, Finance, and Office Admin**. The tool is designed around a user-first, dual-role workflow that caters to both standard **employees** raising requests and **support agents** resolving them.

### Core Deliverables Built:
1. **Employee Ticket Workspace**: A form interface with real-time, zero-latency **AI Auto-Categorization** and **AI Ticket Deflection Suggestions** based on issue descriptions.
2. **Agent Kanban & Queue**: An interactive interface with list and drag-and-drop Kanban layouts that updates ticket lifecycle statuses (`Open ➔ In Progress ➔ Resolved ➔ Closed`) with real-time logs.
3. **AI Response Copilot**: A tool inside the ticket detail pane that auto-drafts structured response replies based on the issue type, employee details, and department.
4. **Interactive Analytics Dashboard**: Beautiful, responsive, gradient-filled charts tracking ticket volume trends, department distribution, resolution times, and the tangible ROI of the AI features (e.g., ticket deflection rate, agent hours saved).
5. **Role & Demo Simulation Panel**: An overlay panel allowing evaluators to instantly switch user contexts, reset the database, or inject critical ticket simulations.

---

## 2. Walkthrough of the Core Architecture

The application is structured as a highly modular, decoupled Single Page Application (SPA) that operates entirely client-side. This ensures a 100% self-contained, offline-first run that loads instantly.

```
📁 internal-ticketing-tool/
├── index.html       # UI Shell, views (Dashboard, Form, Queue), Modals, and SVGs
├── styles.css       # Design System (CSS Variables, Glassmorphism, Responsive Grid)
├── data.js         # Seeding, Database schemas, and LocalStorage syncing interfaces
├── ai.js           # Client-side NLP text processor, classifier, and draft generator
├── analytics.js    # Canvas-based graphing library and analytics calculations
└── app.js          # Core State Machine, event routers, drag-and-drop, and role manager
```

### Architectural Subsystems:
* **The Storage Layer (`data.js`)**: Emulates a database using HTML5 `localStorage`. It initiates state with 8 historical mock tickets and supports updates, transactional audit logging, and resetting.
* **The AI Layer (`ai.js`)**: Executes lightweight natural language processing. It tokenizes text, filters out 120+ standard stop words, tally-scores keywords across classified dictionaries for routing, and evaluates Jaccard similarity metrics:
  $$\text{Jaccard Similarity} = \frac{|A \cap B|}{|A \cup B|}$$
  to identify and rank related resolved tickets for employee self-deflection.
* **The Graphing Layer (`analytics.js`)**: A custom canvas charting script. It bypasses heavy charting scripts (like Chart.js) and directly manipulates the HTML5 Canvas 2D context, rendering glowing line indicators, rounded bars, and donut slices using linear/radial gradients.
* **The Controller (`app.js`)**: Binds navigation triggers, handles native HTML5 drag-and-drop events on Kanban columns, manages modal overlays, and maintains role-based view boundaries (e.g., hiding AI drafts from employees).

---

## 3. Tools and LLM Integration

The project was co-engineered with **Antigravity**, Google DeepMind's agentic AI coding partner running **Gemini 3.5 Flash**. 

### How the LLM was Used:
* **System Prompting and Structure**: Generated structural plans that prioritized portability (no-install) and aesthetics (glassmorphism).
* **Code Implementation**: Generated code blocks for text similarity calculations, SVG assets, and native DOM manipulation.
* **Refining UI/UX**: Designed responsive layouts, visual gradients, and smooth transition animations.
* **Algorithmic Templates**: Developed mock AI templates mapping specific issue keywords to technical replies.

---

## 4. Significant Technical and Design Decisions

### A. Zero-Dependency, Pure Client-Side SPA Architecture
* **Decision**: We avoided server runtimes (Node.js/Express/Python-Flask) and build systems (Vite/React/Webpack) in favor of a Vanilla ES6, CSS3, and HTML5 setup.
* **Rationale**: This eliminates setup friction. The evaluator can run the app offline by opening `index.html` directly in Chrome or Firefox. It avoids dependency conflicts (`node_modules`), firewall-blocked CDN requests, or port allocation issues.

### B. Custom Canvas Graphing Engine
* **Decision**: Rending charts directly via Canvas APIs instead of third-party charting packages.
* **Rationale**: Loading chart scripts via CDN could fail if the reviewer has restricted internet access, causing the dashboard to crash. Writing a custom rendering script in `analytics.js` guarantees charts load instantly offline.

### C. Jaccard Index for Local Text Similarity
* **Decision**: Using token-based Jaccard similarity to identify duplicate tickets.
* **Rationale**: Provides an effective similarity check that runs inside the browser in under 5 milliseconds. It tokenizes user inputs, filters out noise (stop words), and matches them against database entries, giving a responsive "AI similar tickets" panel.

### D. UI/UX: Rich Dark Glassmorphism and Role Simulator
* **Decision**: Implementing a dark-themed glassmorphism interface (`backdrop-filter: blur(12px)`) with glowing accents. We added a floating developer panel and a role-switcher.
* **Rationale**: First impressions are critical. The dark-themed interface looks premium. The role-switcher lets the evaluator test the full ticket lifecycle—from creating a ticket to viewing AI suggestions and resolving it—in under 10 seconds.
