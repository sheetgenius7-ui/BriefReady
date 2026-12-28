# BriefReady 🚀
### Turn Unclear Client Requests into Clear Project Briefs

BriefReady is an AI-powered project requirement analysis tool designed for freelancers, developers and small teams. It transforms raw client messages, emails and project requests into structured, actionable project briefs.

Powered by Google's Gemini AI, BriefReady helps users understand client expectations, identify unclear requirements, discover missing information, detect project risks and maintain a history of project brief changes.

## 🎯 Problem Statement

Client instructions are often incomplete, vague or scattered across emails and chat messages.

Words such as "modern", "professional" and "ASAP" can create misunderstandings when developers interpret them without clarification.

This can lead to:
- Miscommunication between clients and developers.
- Unclear project scope and deliverables.
- Conflicting or dependent requirements.
- Unexpected changes during development.
- Budget and deadline misunderstandings.
- Unnecessary rework and project delays.

## 💡 Our Solution

BriefReady uses Google's Gemini AI to analyse raw client requests and turn them into clear, structured project documentation.

Its core principle is **Zero-Assumption Analysis**: it separates explicitly stated information from ambiguous wording and missing decisions rather than inventing requirements.

Beyond basic requirement extraction, BriefReady provides advanced project intelligence, professional document exports and requirement tracking through version history.

## ✨ Key Features

### 1. Confirmed Requirements
Extracts requirements explicitly mentioned by the client and associates them with exact quotations from the original request.

### 2. Unclear Requirements
Identifies vague expressions and subjective terms that need further clarification.

### 3. Missing Information
Highlights important project decisions that have not been specified, such as budget, deadline, hosting and responsibilities.

### 4. Client Questions
Generates prioritised questions that freelancers and developers can ask clients to resolve uncertainties.

### 5. AI-Generated Project Brief
Converts the analysis into an organised project brief containing project details, requirements, constraints, responsibilities and unresolved decisions.

### 6. Project Completion Checklist
Creates an actionable checklist to help track important project tasks and pending decisions.

### 7. Advanced Requirement Intelligence
Analyses project requirements beyond basic extraction by identifying:
- **Requirement Conflicts:** Detects potentially contradictory instructions.
- **Dependencies:** Identifies relationships between requirements and tasks.
- **Scope Gaps:** Highlights important areas that may be missing from the project scope.
- **Project Risks:** Identifies potential risks that could affect project implementation and delivery.

### 8. Professional Document Export
Allows users to download their generated project briefs and analysis in multiple formats:
- PDF
- DOCX (Microsoft Word)
- TXT

This makes project documentation easier to share, review and maintain.

### 9. Requirement Tracking & Version History
Provides a history of analysed project requests and their generated briefs.

Users can:
- Save completed project analyses.
- View previously analysed requests.
- Maintain multiple versions of a project brief.
- Restore an earlier version of a brief.
- Delete saved history entries.

History is maintained using browser localStorage, so users do not need to create an account or configure a database.

### 10. Edit, Copy and Human Review
Users can edit generated project briefs, copy analysis results and review AI-generated findings before sharing documentation with clients.

## 🔄 How It Works

1. **Paste the Client Request:** Enter a raw email, chat message or project description.
2. **AI Analysis:** Gemini analyses the request and separates confirmed requirements, unclear wording and missing information.
3. **Advanced Intelligence:** The application identifies conflicts, dependencies, scope gaps and potential project risks.
4. **Review the Findings:** Examine original quotations, generated questions and identified gaps.
5. **Generate the Project Brief:** Review and edit the structured project brief.
6. **Track and Export:** Save the analysis in history, restore earlier brief versions or export documentation as PDF, DOCX or TXT.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| TypeScript | Type-safe application development |
| Node.js | Backend runtime |
| Express.js | Backend API handling |
| Google Gemini API | AI-powered requirement analysis |
| Zod | Input and AI response validation |
| jsPDF | PDF document generation |
| docx | Microsoft Word document generation |
| Browser localStorage | Local analysis and version history |
| Vercel | Application deployment |
| Git & GitHub | Version control and source code management |

## 🏗️ Application Architecture

```text
                  USER
                    |
                    v
             React.js Frontend
                    |
                    v
              Express Backend
                    |
                    v
             Input Validation
                  (Zod)
                    |
                    v
            Google Gemini API
                    |
                    v
          Structured AI Analysis
                    |
                    v
           Response Validation
                    |
                    v
           React Results Interface
                    |
        -----------------------------
        |             |             |
        v             v             v
   Requirement    Advanced       Project
   Extraction     Intelligence   Brief
        |             |             |
        v             v             v
   Confirmed      Conflicts      Edit / Copy
   Unclear        Dependencies   Export
   Missing        Scope Gaps     PDF / DOCX / TXT
   Questions      Project Risks
                                      |
                                      v
                              Version History
                                      |
                              ----------------
                              |              |
                              v              v
                           Restore         Delete
                           Versions        History
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm installed.
- Git installed.
- A Google Gemini API key.

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/sheetgenius7-ui/BriefReady.git
```

**2. Navigate into the project**

```bash
cd BriefReady
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Never upload your real API key or secret credentials to GitHub.

**5. Start the development server**

```bash
npm run dev
```

Open the local application at:

```text
http://127.0.0.1:3000
```

## 🔐 Privacy and Responsible AI

- Client requests are analysed to generate project insights.
- AI-generated findings should be reviewed by a human.
- The application aims to avoid unsupported assumptions.
- API credentials should be stored securely in environment variables.
- Analysis history is stored in the user's browser using localStorage.
- Users should avoid submitting confidential client information unless they have permission.

## 🔮 Future Enhancements

Potential future improvements include:

1. **Multi-format Request Upload:** Analyse project requests directly from PDF, DOCX and TXT files.
2. **Scope Change Detection:** Compare original and revised client requests to identify added, removed and modified requirements.
3. **Improved Project Collaboration:** Explore ways to share and review project briefs with clients and team members.

## 🎯 Project Impact

BriefReady aims to help freelancers and development teams:

- Understand client expectations more clearly.
- Identify project uncertainties before development begins.
- Detect conflicting requirements and potential risks.
- Reduce avoidable misunderstandings.
- Improve communication with clients.
- Prepare professional project documentation.
- Track changes to project briefs.
- Establish clearer project scope before implementation.

## 👥 Team

**Team Avengers**

Developed as a collaborative hackathon project.

## 🌐 Project Links

- **Live Website:** https://brief-ready-1l5y.vercel.app/
- **GitHub Repository:** https://github.com/sheetgenius7-ui/BriefReady

---

**BriefReady — Understand First. Build Better.**
