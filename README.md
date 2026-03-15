# 🔍 TraceX

**AI-powered test case generation and traceability platform** — Transform requirements into structured, compliant test cases with full traceability, powered by a multi-agent workflow.

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-brightgreen)
![Google ADK](https://img.shields.io/badge/Google%20ADK-1.13%2B-orange)
![React](https://img.shields.io/badge/React-18.3-61DAFB)
![License](https://img.shields.io/badge/license-Proprietary-red)

---

## Overview

TraceX is an intelligent multi-agent platform that uses Google's Agent Development Kit (ADK) to orchestrate **7 specialized AI agents** in sequence. Each agent handles a distinct phase — from parsing raw requirements to generating IEEE-829 compliant test cases, verifying regulatory compliance, inserting traceability links into BigQuery, and creating Jira issues.

The platform ships with a modern **React + TypeScript** frontend for interactive chat-based analysis and a **BigQuery MCP Server** for database operations — all designed for enterprise-grade requirement traceability.

### Key Capabilities

| Capability | Details |
|---|---|
| **Requirement Parsing** | JSON schema extraction with confidence scores and PII detection |
| **Test Case Generation** | IEEE-829 compliant test cases with procedures, data handling, and environment specs |
| **Compliance Verification** | Cross-references regulatory standards (FDA 21 CFR, FHIR, ISO, IEC, etc.) |
| **Edge Case Detection** | Identifies boundary conditions, invalid inputs, race conditions, and security tests |
| **BigQuery Integration** | Streams traceability data with audit logging via Cloud Logging |
| **Jira Integration** | Automatically creates issues for generated test cases |
| **MCP Tool Integration** | Extensible BigQuery and Jira connectors via Model Context Protocol |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        React UI (Vite)                           │
│    ChatInput → API Service → /api/tracex/run → Display Results   │
└──────────────────────┬───────────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────────┐
│                   SequentialAgent (Orchestrator)                  │
│                                                                  │
│   ┌────────────┐  ┌─────────┐  ┌──────────────┐  ┌───────────┐ │
│   │ IngestAgent│→ │ KbAgent │→ │TestCaseAgent │→ │EdgeCase   │ │
│   │            │  │         │  │              │  │Agent      │ │
│   └────────────┘  └─────────┘  └──────────────┘  └───────────┘ │
│                                                                  │
│   ┌────────────────┐  ┌──────────────────┐  ┌────────────────┐  │
│   │ComplianceAgent │→ │TraceabilityAgent │→ │IntegrationAgent│  │
│   └────────────────┘  └──────────────────┘  └────────────────┘  │
└──────────────────────┬───────────────┬───────────────────────────┘
                       │               │
                       ▼               ▼
              ┌────────────────┐  ┌──────────────┐
              │ BigQuery MCP   │  │  Jira MCP    │
              │ Server         │  │  Server      │
              └────────────────┘  └──────────────┘
```

### Design Principles

- **Sequential pipeline** — each agent processes the output of the previous one, building up a complete traceability chain.
- **Modular prompt system** — every agent loads 3 system prompts (Base, Business, Knowledge) via a `PromptFactory`, enabling domain-specific customization.
- **MCP protocol** — tools are exposed via the Model Context Protocol, making the system extensible and framework-agnostic.
- **Session isolation** — each analysis request runs in its own session with unique user and session IDs.

---

## Prerequisites

| Requirement | Version |
|---|---|
| Python | 3.11 or higher |
| Node.js | LTS (for React UI) |
| Google API Key | Gemini API access |
| Google Cloud Project | BigQuery-enabled project |
| Jira Instance | (Optional) For issue creation |

---

## Quick Start

### 1. Clone & set up the environment

```bash
git clone <repository-url>
cd TraceX

# Create and activate a virtual environment
python -m venv .venv

# Windows
.venv\Scripts\activate

# Linux / macOS
source .venv/bin/activate

# Install dependencies
pip install -e .
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```bash
# ─── Google Gemini API ───
GOOGLE_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=gemini-2.0-flash

# ─── BigQuery Configuration ───
BQ_PROJECT=<your-gcp-project-id>
BQ_DATASET=traceability
BQ_TABLE=requirement_testcase_links

# ─── MCP Servers ───
BIGQUERY_MCP_SERVER_URL=http://localhost:8080
JIRA_MCP_SERVER_URL=<your-jira-mcp-endpoint>
```

### 3. Start the BigQuery MCP Server

```bash
cd agent_tools/bigquery_mcp_server

# Install server dependencies
pip install -r requirements.txt

# Start the server
python server.py
```

On success the server logs:

```
Starting BigQuery MCP Server on 0.0.0.0:8080
```

### 4. Run the agent pipeline

```bash
# From the project root
python main.py
```

### 5. Start the React UI (optional)

```bash
cd react_ui/trace-x-insights

# Install dependencies
npm install

# Start development server
npm run dev
```

The UI will be available at `http://localhost:8080`.

---

## Agent Pipeline

TraceX executes 7 agents in sequence. Each agent is specialized for a distinct phase of the traceability workflow:

| # | Agent | Purpose | Output |
|---|---|---|---|
| 1 | **IngestAgent** | Parses raw requirements into structured JSON | `RequirementOutput` with req_id, priority, acceptance criteria, tags, confidence |
| 2 | **KbAgent** | Searches compliance knowledge bases | Healthcare regulations, referenced standards |
| 3 | **TestCaseAgent** | Generates IEEE-829 test cases | Test cases with procedures, preconditions, expected results, pass criteria |
| 4 | **EdgeCaseAgent** | Identifies boundary & edge cases | Edge case array (boundary conditions, invalid inputs, race conditions) |
| 5 | **ComplianceAgent** | Maps test cases to regulatory clauses | `final_test_cases` with compliance mappings |
| 6 | **TraceabilityAgent** | Inserts traceability links into BigQuery | Requirement ↔ test case links in BigQuery |
| 7 | **IntegrationAgent** | Creates Jira issues | Jira tickets for generated test cases |

---

## BigQuery MCP Server

The custom MCP server exposes BigQuery operations as tools via the Model Context Protocol (SSE transport).

**Location**: `agent_tools/bigquery_mcp_server/server.py`

### Exposed Tools

| Tool | Description |
|---|---|
| `run_query(sql)` | Execute a SELECT query and return normalized rows |
| `run_dml(sql)` | Execute INSERT/UPDATE/DELETE and return rows affected |
| `insert_rows(table, rows)` | Streaming insert via `insert_rows_json` |

### Docker Deployment

```bash
cd agent_tools/bigquery_mcp_server

docker build -t tracex-bq-mcp:latest .
docker run -e BQ_PROJECT=<your-project> -p 8080:8080 tracex-bq-mcp:latest
```

---

## React UI

A modern chat-based interface built with React, TypeScript, and Vite.

### Pages

| Route | Page | Description |
|---|---|---|
| `/login` | Login | User authentication |
| `/` | Chat | Main interface — submit requirements, view agent responses |
| `/insights` | Insights | Analysis insights and visualizations |
| `/dashboard` | Dashboard | Metrics, KPIs, trend charts, success rate gauge |
| `/results` | Results | Test case results table with export |

### Tech Stack

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS + shadcn/ui (Radix UI primitives)
- **State**: TanStack React Query + React Context
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts

### Docker Deployment

```bash
cd react_ui/trace-x-insights

docker build -t tracex-ui:latest .
docker run -p 8080:8080 tracex-ui:latest
```

---

## Project Structure

```
TraceX/
├── main.py                          # Sequential workflow entry point
├── root_agent.py                    # Loop orchestration variant
├── test.py                          # Test runner
├── pyproject.toml                   # Python project config & dependencies
├── README.md                        # This file
│
├── agent_tools/
│   ├── bigquery_tool.py             # BigQuery utility functions
│   ├── traceability_tool.py         # Inserts requirement ↔ test-case links
│   └── bigquery_mcp_server/
│       ├── server.py                # FastMCP BigQuery server (SSE)
│       ├── requirements.txt         # Server dependencies
│       └── Dockerfile               # Cloud Run deployment
│
├── agents/                          # 7 specialized agents
│   ├── IngestAgent/
│   │   ├── agent.py                 # Agent definition & config
│   │   ├── baseclass.py             # RequirementOutput Pydantic schema
│   │   └── prompt/
│   │       ├── prompt_factory.py    # Loads system prompts
│   │       └── prompt_library/
│   │           ├── SystemBasePrompt.txt
│   │           ├── SystemBusinessPrompt.txt
│   │           └── SystemKnowledgePrompt.txt
│   ├── KbAgent/                     # Same structure as above
│   ├── TestCaseAgent/
│   ├── EdgeCaseAgent/
│   ├── ComplianceAgent/
│   ├── TraceabilityAgent/
│   └── IntegrationAgent/
│
└── react_ui/trace-x-insights/
    ├── package.json                 # Frontend dependencies
    ├── vite.config.ts               # Vite config with API proxy
    ├── tailwind.config.ts           # Tailwind theme
    ├── Dockerfile                   # Multi-stage nginx build
    ├── default.conf                 # Nginx config
    └── src/
        ├── App.tsx                  # Router setup & providers
        ├── main.tsx                 # Entry point
        ├── components/              # UI components (Chat, Sidebar, etc.)
        ├── contexts/                # User auth context
        ├── hooks/                   # Custom React hooks
        ├── pages/                   # Route pages
        ├── services/                # API client
        ├── types/                   # TypeScript type definitions
        └── utils/                   # Utility functions
```

---

## Configuration Reference

All settings are configurable via environment variables or a `.env` file.

| Variable | Default | Description |
|---|---|---|
| `GOOGLE_API_KEY` | — | Google Gemini API key |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Gemini model to use |
| `BQ_PROJECT` | — | Google Cloud project ID |
| `BQ_DATASET` | `traceability` | BigQuery dataset name |
| `BQ_TABLE` | `requirement_testcase_links` | BigQuery table name |
| `BIGQUERY_MCP_SERVER_URL` | `http://localhost:8080` | BigQuery MCP server endpoint |
| `JIRA_MCP_SERVER_URL` | — | Jira MCP server endpoint |
| `VITE_API_BASE_URL` | `http://localhost:3000/api` | Frontend API base URL |

---

## API Reference

### Run TraceX Analysis

```
POST /api/tracex/run
```

**Request Body:**

```json
{
  "requirement_text": "The system shall authenticate users via SSO...",
  "user_id": "user-123",
  "session_id": "session-abc",
  "timeout_seconds": 600
}
```

**Response:**

```json
{
  "aggregated": "Combined output from all 7 agents...",
  "per_agent": [
    {
      "agent_name": "IngestAgent",
      "outputs": ["...parsed requirement JSON..."]
    },
    {
      "agent_name": "TestCaseAgent",
      "outputs": ["...generated test cases..."]
    }
  ]
}
```

---

## Security

- **No LLM at tool layer** — MCP servers execute operations directly; they never make model API calls.
- **Session isolation** — each analysis request runs in its own session with isolated state.
- **Structured outputs** — Pydantic schemas validate all agent outputs, preventing malformed data.
- **PII handling** — IngestAgent supports pseudonymization, masking, and synthetic data modes.
- **Audit logging** — TraceabilityAgent logs all BigQuery operations via Cloud Logging.

---

## License

Proprietary. See source file headers for the full license notice.