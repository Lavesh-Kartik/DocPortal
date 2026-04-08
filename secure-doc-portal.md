# Secure Document Portal Plan

## Overview
A dual-purpose secure cloud-based document management portal fulfilling both Full Stack Development-II and Cloud Computing lab requirements. The system allows users to securely upload, manage, and share documents utilizing robust standard practices.

## Project Type
WEB and BACKEND

## Success Criteria
- Frontend built with React and a premium UI library (Shadcn UI with glassmorphism/modern styling) successfully connects to Backend using Axios.
- Role-based Access Control (RBAC) implemented: **Admin** (can view/manage all or system-wide events) and **Regular User** (can manage their own documents).
- Backend built with Spring Boot securely authenticates users using JWT.
- Spring Boot uses **Supabase (PostgreSQL)** as its primary database for storing user schemas, document metadata, and roles.
- Documents are successfully stored and retrieved from **AWS S3** using pre-signed URLs.
- The cloud infrastructure (S3 buckets, EC2 instances) is fully provisioned from an empty AWS account.
- The platform can be deployed on an AWS EC2 instance.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Shadcn UI, Axios (Dynamic, beautiful UI with hover effects and animations)
- **Backend**: Spring Boot, JWT (Enterprise-level Java framework with standard stateless authentication)
- **Database**: Supabase PostgreSQL (Managed Postgres database, configured via MCP)
- **Infrastructure**: AWS EC2, AWS S3, Pre-signed URLs (Scalable compute, secure cloud-native storage, provisioned from scratch)

## File Structure
```text
/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── pages/
│   │   └── App.js
│   └── package.json
└── backend/           # Spring Boot application
    ├── src/
    │   ├── main/
    │   │   ├── java/
    │   │   │   └── com/portal/
    │   │   │       ├── config/
    │   │   │       ├── controller/
    │   │   │       ├── model/
    │   │   │       ├── repository/
    │   │   │       ├── security/
    │   │   │       └── service/
    │   │   └── resources/
    │   │       └── application.yml
    └── pom.xml
```

## Task Breakdown
1. **Task 1: Project Repository & Supabase Database Setup**
   - **Agent**: `orchestrator`
   - **Skills**: `clean-code`
   - **INPUT**: Plan file, Supabase credentials
   - **OUTPUT**: Initialized `frontend` (React) and `backend` (Spring Boot). A Supabase PostgreSQL database instantiated via MCP.
   - **VERIFY**: Both apps can start locally. Supabase DB connection string can be derived.

2. **Task 2: AWS Infrastructure Setup (S3 & EC2)**
   - **Agent**: `devops-engineer`
   - **Skills**: `aws-skills`
   - **INPUT**: AWS Account
   - **OUTPUT**: Provisioned S3 bucket with CORS/Pre-signed URL capabilities, and a baseline EC2 instance (Ubuntu/Linux).
   - **VERIFY**: Able to view the bucket and instance in AWS CLI or console without errors.

3. **Task 3: Backend Authentication, Roles & Database Integration**
   - **Agent**: `backend-specialist`
   - **Skills**: `api-patterns`, `database-design`
   - **INPUT**: Spring Boot boilerplate, Supabase URL
   - **OUTPUT**: Spring Data JPA connection to Supabase Postgres. User & Role schemas (Admin vs User), and JWT login/register endpoints.
   - **VERIFY**: API endpoints return valid JWT tokens on correct credentials and deny unauthorized roles.

4. **Task 4: AWS S3 Integration (Backend)**
   - **Agent**: `backend-specialist`
   - **Skills**: `aws-skills`
   - **INPUT**: AWS Credentials, AWS S3 Bucket Name
   - **OUTPUT**: Service class to generate pre-signed URLs for upload and download, tracking metadata in Supabase.
   - **VERIFY**: Postman can retrieve a working pre-signed URL for an S3 object.

5. **Task 5: Frontend Premium UI & Routing**
   - **Agent**: `frontend-specialist`
   - **Skills**: `react-patterns`, `frontend-design`
   - **INPUT**: React boilerplate
   - **OUTPUT**: Beautifully themed UI (MUI with dark mode/vibrant accents). Login, Register UI, and role-based secure routing (React Router).
   - **VERIFY**: User can navigate pages; Admin and User pathways are appropriately guarded.

6. **Task 6: Frontend Document Management Dashboard**
   - **Agent**: `frontend-specialist`
   - **Skills**: `react-ui-patterns`
   - **INPUT**: Secure session
   - **OUTPUT**: Dynamic dashboard UI. Features: file upload/download using Axios & S3 pre-signed URLs, and separate views for Admins/Users.
   - **VERIFY**: File uploads to S3 directly from browser seamlessly.

7. **Task 7: Deployment to EC2**
   - **Agent**: `devops-engineer`
   - **Skills**: `deployment-procedures`
   - **INPUT**: Completed Codebase, EC2 Instance
   - **OUTPUT**: Spring Boot backend running via standard service, and Frontend built and served (or deployed to an S3 bucket for static hosting, linking to EC2 backend).
   - **VERIFY**: Public accessible IP correctly serves the React app and connects to backend APIs.

## Phase X: Verification
- [ ] Security Scan: `python .agent/skills/vulnerability-scanner/scripts/security_scan.py .`
- [ ] UX Audit: `python .agent/skills/frontend-design/scripts/ux_audit.py .`
- [ ] Build React: `cd frontend && npm run build`
- [ ] Build Spring Boot: `cd backend && mvn clean package`
- [ ] Rule Compliance check: Manual verification
