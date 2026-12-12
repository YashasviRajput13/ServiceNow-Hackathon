# OneDoor 🚪

### Student Support & Triage Platform

OneDoor is a mobile-friendly web application prototype designed for a university student-support hackathon under the **Student Triage & Routing** track.

It aims to provide students with a centralized platform to access support services and help route their requests to the appropriate support channels.

## ✨ Project Overview

OneDoor is designed to simplify the student support experience through an accessible interface, structured support requests, and routing-related functionality.

## 🚀 Key Modules

Based on the current project structure:

- **Student Dashboard** – Student-facing dashboard.
- **Support Form** – Interface for submitting support requests.
- **AI Assistant** – AI assistant interface.
- **SOS Screen** – Emergency support interface.
- **Staff View** – Staff-facing interface.
- **Review & Confirm** – Request review and confirmation.
- **Step Progress** – Progress indicator for multi-step workflows.
- **Login Screen** – User login interface.

## 🛠️ Tech Stack

**Frontend**
- React 19
- TypeScript
- Tailwind CSS 4
- Vite

**Backend**
- Node.js
- Express.js

**AI Integration**
- Google Gemini API (`@google/genai`)

**Libraries & Tools**
- Lucide React
- Motion
- dotenv

## 📁 Project Structure

```text
ServiceNow-Hackathon/
├── public/
│   └── images/
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   │   └── mockData.ts
│   ├── utils/
│   │   ├── RoutingEngine.ts
│   │   └── safety.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── types.ts
├── server.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js
- npm

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd ServiceNow-Hackathon
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using the provided `.env.example` file and configure the required environment variables.

### 4. Start the development server

```bash
npm run dev
```

### 5. Build the project

```bash
npm run build
```

### 6. Run type checking

```bash
npm run lint
```

## 🎯 Hackathon Track

**Student Triage & Routing**

## 🤝 Contributions

Contributions, suggestions, and improvements are welcome!

Please consider creating a separate branch and submitting a pull request for your changes.

## 📄 License

Refer to the repository for licensing information.