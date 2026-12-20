# BriefReady 🚀
### Turn Unclear Client Requests into Clear Project Briefs

BriefReady is an AI-powered project requirement analysis tool designed for freelancers, developers and small teams. It transforms raw client messages, emails and project requests into structured, actionable project briefs.

It helps users understand exactly what a client wants, identify unclear requirements, discover missing information and prepare the right questions before starting development.

## 🎯 Problem Statement

Client instructions are often incomplete, vague or scattered across emails and chat messages.

Words such as "modern", "professional" and "ASAP" can create misunderstandings when developers interpret them without clarification.

This can lead to:
- Miscommunication between clients and developers.
- Unclear project scope and deliverables.
- Unexpected changes during development.
- Budget and deadline misunderstandings.
- Unnecessary rework and project delays.

## 💡 Our Solution

BriefReady uses Google's Gemini AI to analyse raw client requests and turn them into clear, structured project documentation.

Its core principle is **Zero-Assumption Analysis**: it separates explicitly stated information from ambiguous wording and missing decisions rather than inventing requirements.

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

### 7. Edit, Copy and Export
Allows users to edit the generated brief, copy the results and download the brief as a TXT file.

### 8. Human Review
Encourages users to review AI-generated findings before sharing the final brief with clients.

## 🔄 How It Works

1. **Paste the Client Request:** Enter a raw email, chat message or project description.
2. **AI Analysis:** Gemini analyses the request and separates confirmed requirements, unclear wording and missing information.
3. **Review the Findings:** Examine the original quotations, generated questions and identified gaps.
4. **Generate the Project Brief:** Review, edit, copy or export the structured brief.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| TypeScript | Type-safe application development |
| Node.js | Backend runtime |
| Express.js | Backend API handling |
| Google Gemini API | AI-powered requirement analysis |
| Zod | Input and AI response validation |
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
       ---------------------
       |         |         |
       v         v         v
   Requirements Questions  Project
   & Gaps                 Brief
                          |
                          v
                   Edit / Copy /
                   TXT Export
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

Create the appropriate environment file and add your Gemini API key using the variable name expected by the backend configuration.

```env
GEMINI_API_KEY=your_api_key_here
```

Never upload your real API key or secret credentials to GitHub.

**5. Start the development server**

```bash
npm run dev
```

Use the scripts defined in `package.json` if your local development or production commands differ.

## 🔐 Privacy and Responsible AI

- Client requests are analysed to generate project insights.
- AI-generated findings should be reviewed by a human.
- The application aims to avoid unsupported assumptions.
- API credentials should be stored securely in environment variables.
- Users should avoid submitting confidential client information unless they have permission.

## 🔮 Future Enhancements — Round 3

The following improvements are planned:

1. **Scope Change Detection:** Compare original and revised client requests to identify added, removed and modified requirements.
2. **Project Risk and Dependency Analysis:** Identify conflicting requirements, missing dependencies and potential project risks.
3. **Multi-format Request Analysis:** Support PDF, DOCX and TXT uploads for analysing project requests from different document formats.

## 🎯 Project Impact

BriefReady aims to help freelancers and development teams:

- Understand client expectations more clearly.
- Identify project uncertainties before development begins.
- Reduce avoidable misunderstandings.
- Improve communication with clients.
- Prepare structured project documentation.
- Establish clearer project scope before implementation.

## 👥 Team

**Team Avengers**

Developed as a collaborative hackathon project.

## 🌐 Project Links

- **Live Website:** https://brief-ready-1l5y.vercel.app/
- **GitHub Repository:** https://github.com/sheetgenius7-ui/BriefReady

---

**BriefReady — Understand First. Build Better.**
