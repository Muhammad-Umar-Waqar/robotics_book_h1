<!--
SYNC IMPACT REPORT
Version change: N/A → 1.0.0
Added sections:
- Core Principles (6 principles including Spec-First Development, Accuracy and Consistency, Reusability and Modularity, Technical Standards Compliance, User Experience and Personalization, Quality and Integrity)
- Key Standards
- Development Workflow and Constraints
- Governance
Modified sections: N/A
Removed sections: N/A
Templates requiring updates:
- ✅ .specify/templates/plan-template.md (updated Constitution Check section)
- ⚠️ .specify/templates/spec-template.md (may need requirements alignment - no changes required)
- ⚠️ .specify/templates/tasks-template.md (may need task categorization updates - no changes required)
- ⚠️ README.md (not found - no changes required)
Follow-up TODOs: None
-->

# AI-Spec–Driven Unified Technical Book with Embedded RAG Chatbot Constitution

## Core Principles

### Spec-First Development (NON-NEGOTIABLE)
Spec-first development using Spec-Kit Plus and Claude Code: All features must be defined in specifications before implementation; Specifications must be complete and approved before any code is written; Use Claude Code subagents and agent skills for implementation.

### Accuracy and Consistency
Accuracy and consistency between book content and chatbot responses: All content must be factually accurate and consistent across the book and RAG chatbot; No hallucinated content in chatbot responses (RAG-only grounding); Developer-focused clarity for software engineering audience.

### Reusability and Modularity
Reusability via agents, subagents, and skills: Claude Code subagents and agent skills must be reusable and documented; Personalization and accessibility through auth, localization, and user profiling; Clean separation of specs, content, agents, and backend services.

### Technical Standards Compliance
Technical standards using specified technology stack: Book authored using Docusaurus and deployed on GitHub Pages; All content generated and structured via Spec-Kit Plus specifications; RAG stack must use OpenAI Agents/ChatKit SDKs, FastAPI backend, Neon Serverless Postgres, Qdrant Cloud (Free Tier).

### User Experience and Personalization
User experience with authentication and personalization: Authentication implemented using better-auth.com; User profiling collected at signup (software + hardware background); Chapter-level controls for personalizing content per logged-in user and translating chapter content into Urdu on demand.

### Quality and Integrity

Quality and integrity with single unified repository: Single unified repository with clean separation of concerns; Cloud services limited to free tiers where specified; No hallucinated content in chatbot responses (RAG-only grounding).

## Key Standards
Technology stack requirements and architectural constraints: Book authored using Docusaurus and deployed on GitHub Pages; All content generated and structured via Spec-Kit Plus specifications; Embedded RAG chatbot must answer global book-level questions and questions constrained to user-selected text only; RAG stack must use OpenAI Agents/ChatKit SDKs, FastAPI backend, Neon Serverless Postgres, Qdrant Cloud (Free Tier); Claude Code subagents and agent skills must be reusable and documented; Authentication implemented using better-auth.com; User profiling collected at signup (software + hardware background); Chapter-level controls for personalizing content per logged-in user and translating chapter content into Urdu on demand.

## Development Workflow and Constraints
Development practices and project constraints: Spec-first development using Spec-Kit Plus and Claude Code; Accuracy and consistency between book content and chatbot responses; Developer-focused clarity (software engineering audience); Reusability via agents, subagents, and skills; Personalization and accessibility (auth, localization, user profiling); Single unified repository; Cloud services limited to free tiers where specified; Clean separation of specs, content, agents, and backend services; No hallucinated content in chatbot responses (RAG-only grounding).

## Governance

All development must comply with these principles: Spec-first approach using Spec-Kit Plus and Claude Code; Accuracy and consistency in all content and responses; Technical standards compliance with specified technology stack; Quality and integrity in implementation; Adherence to constraints and success criteria. Amendments to this constitution require explicit documentation and approval.

**Version**: 1.0.0 | **Ratified**: 2025-12-25 | **Last Amended**: 2025-12-25
