# Secure Document Portal

[![Tech Stack](https://img.shields.io/badge/Stack-Spring_Boot_%2B_React-blue)](https://github.com/lavesh/secure-doc-portal)
[![Database](https://img.shields.io/badge/Database-PostgreSQL_%28Supabase%29-green)](https://supabase.com)
[![Storage](https://img.shields.io/badge/Storage-AWS_S3_%28Encrypted%29-orange)](https://aws.amazon.com/s3/)
[![Security](https://img.shields.io/badge/Security-JWT_%2B_RBAC_%2B_Presigned_URLs-red)](https://github.com/lavesh/secure-doc-portal)

A secure, enterprise-grade document management system with encrypted cloud storage, role-based access control, and secure inter-user file sharing. Built with Spring Boot 4.x and React 19.

---

## 🔐 Security Architecture

### Multi-Layer Security Model

| Layer | Implementation | Purpose |
|-------|---------------|---------|
| **Authentication** | JWT (JSON Web Tokens) | Stateless, token-based auth with configurable secret |
| **Authorization** | Spring Security RBAC | `ROLE_USER` and `ROLE_ADMIN` with method-level protection |
| **Encryption at Rest** | AWS S3 SSE-S3 (AES-256) | All uploaded files are encrypted server-side on S3 |
| **Secure Sharing** | Cryptographic Share Codes | 8-character codes from `SecureRandom` prevent user enumeration |
| **Download Protection** | Presigned URLs (15-min expiry) | Time-limited download links that auto-expire |
| **Password Storage** | BCrypt hashing | Industry-standard password hashing with salt |
| **Transport Security** | HTTPS-ready + Nginx proxy | Security headers (X-Frame-Options, X-Content-Type-Options, X-XSS-Protection) |

### Secure File Sharing Flow

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   User A     │       │   Backend    │       │   AWS S3     │
│  (Owner)     │       │  (Spring)    │       │  (Encrypted) │
└──────┬───────┘       └──────┬───────┘       └──────┬───────┘
       │                      │                      │
       │  1. Upload file      │                      │
       │─────────────────────>│  2. Encrypt & Store  │
       │                      │─────────────────────>│
       │                      │                      │
       │  3. Share with code  │                      │
       │  (e.g. "A3K7BN2X")  │                      │
       │─────────────────────>│  4. Add to           │
       │                      │     document_shares  │
       │                      │                      │

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   User B     │       │   Backend    │       │   AWS S3     │
│ (Recipient)  │       │  (Spring)    │       │  (Encrypted) │
└──────┬───────┘       └──────┬───────┘       └──────┬───────┘
       │                      │                      │
       │  5. Request download │                      │
       │─────────────────────>│  6. Verify access    │
       │                      │  (owner/shared/admin)│
       │                      │                      │
       │                      │  7. Generate 15-min  │
       │  8. Presigned URL    │     presigned URL    │
       │<─────────────────────│                      │
       │                      │                      │
       │  9. Direct download from S3 (bypasses backend)
       │─────────────────────────────────────────────>│
       │                      │                      │
       │  URL expires after 15 minutes               │
```

### Why This is Secure

1. **No User Enumeration**: User IDs are not sequential numbers. Each user gets a cryptographically random 8-character `shareCode` (e.g., `A3K7BN2X`) generated via `java.security.SecureRandom`. Attackers cannot guess or enumerate user identifiers.

2. **Encrypted Storage**: Files are encrypted at rest using AWS S3 Server-Side Encryption (SSE-S3, AES-256). Even if the S3 bucket is compromised, files are unreadable without AWS decryption keys.

3. **Time-Limited Downloads**: Download URLs expire after 15 minutes. Even if a presigned URL is intercepted or leaked, it becomes useless after expiry. Files are **never** publicly accessible on S3.

4. **Access Control Enforcement**: Every download request passes through JWT authentication AND authorization checks. The backend verifies the requester is either:
   - The file owner
   - Explicitly added to the `document_shares` list
   - A system admin

5. **No File Streaming Through Backend**: Files are downloaded directly from S3 via presigned URLs. The backend never handles file bytes during download, reducing attack surface and improving performance.

6. **Password Security**: Passwords are hashed with BCrypt (cost factor 10), making brute-force attacks computationally infeasible.

---

## ✨ Features

### For Users
- **Encrypted File Upload**: Drag-and-drop or click-to-upload with AES-256 encryption at rest
- **Secure Sharing**: Share files using recipient's Share Code — no email addresses exposed
- **Tabbed Dashboard**: "My Files" / "Shared With Me" tabs for clear document organization
- **Presigned Downloads**: Time-limited, secure download links (15-min expiry)
- **File Search**: Real-time document search across all accessible files
- **File Type Detection**: Automatic iconography for PDFs, images, archives, etc.

### For Admins
- **Dashboard Analytics**: Total users, documents, admin count statistics
- **User Management**: View all users, update roles, delete accounts
- **Document Oversight**: View and manage all documents across the platform
- **Role-Based Access Control**: Promote/demote users between USER and ADMIN roles

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.x | UI framework |
| Vite | 8.x | Build tool & dev server |
| Tailwind CSS | 3.x | Utility-first styling |
| Framer Motion | 12.x | Animations & transitions |
| Axios | 1.x | HTTP client |
| React Router DOM | 7.x | Client-side routing |
| Lucide React | 1.x | Icon library |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Spring Boot | 4.x | Application framework |
| Java | 17 | Language runtime |
| Spring Security | 6.x | Authentication & authorization |
| Spring Data JPA | - | Database ORM |
| AWS SDK for Java | 2.20.x | S3 storage operations |
| BCrypt | - | Password hashing |
| JJWT | 0.12.x | JWT token handling |

### Infrastructure
| Service | Purpose |
|---------|---------|
| AWS S3 | Encrypted file storage (SSE-S3 AES-256) |
| Supabase (PostgreSQL) | Relational database |
| AWS EC2 | Application hosting |
| Nginx | Reverse proxy & static file serving |

---

## 🚀 Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.x
- AWS Account (S3 bucket)
- PostgreSQL instance (Supabase recommended)

### 1. Database Setup (Supabase)
This project uses highly scalable PostgreSQL hosted on Supabase.
1. Create an account and sign in at [Supabase](https://supabase.com).
2. Click **New Project**, select your organization, and name it "Secure Doc Portal".
3. Provide a very strong **Database Password** (Save this password, you will need it later for your `.env`!).
4. Choose the region closest to your users and click **Create new project**.
5. Once provisioned, click **Connect** in the top right of the dashboard.
6. Under PostgreSQL URI or connection strings, gather your `Host`, `Database name`, `Port`, and `User`.
7. *Note*: The Spring Boot backend uses Hibernate `ddl-auto: update`, which means as soon as you run the backend, it will automatically connect to Supabase and generate all tables, columns, and foreign keys for you completely automatically!

### 2. Backend Configuration
Create `backend/.env`:
```env
DB_PASSWORD=your_db_password
JWT_SECRET=your_super_long_and_secure_jwt_secret_key
S3_BUCKET_NAME=your-s3-bucket-name
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=ap-south-1
```

### 3. Run Backend
```bash
cd backend
./mvnw clean spring-boot:run
```
Server starts on `http://localhost:8080`.

### 4. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
App available at `http://localhost:5173`.

---

## 🏗️ Architecture

### Directory Structure
```
Project/
├── backend/                    # Spring Boot Application
│   ├── src/main/java/
│   │   └── com/example/demo/
│   │       ├── config/         # AWS S3, Security configuration
│   │       ├── controller/     # REST API endpoints
│   │       ├── dto/            # Request/Response DTOs
│   │       ├── model/          # JPA entities (User, Document)
│   │       ├── repository/     # Data access layer
│   │       ├── security/       # JWT filter, UserDetails, auth
│   │       └── service/        # Business logic (FileStorageService)
│   ├── src/main/resources/
│   │   └── application.yml     # App configuration
│   └── .env                    # Secret environment variables
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/ui/      # Reusable UI components
│   │   ├── pages/              # Dashboard, AdminDashboard, Login
│   │   └── services/           # API clients (auth, file, admin)
│   └── vite.config.js          # Vite config + dev proxy
├── deploy/                     # EC2 deployment scripts
│   ├── deploy.sh               # One-command build & deploy
│   ├── setup-ec2.sh            # First-time EC2 setup
│   ├── nginx.conf              # Reverse proxy configuration
│   ├── secure-doc-portal.service # systemd service
│   └── s3-cors-config.json     # S3 CORS policy
└── README.md
```

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/signin` | Public | Login, returns JWT + share code |
| POST | `/api/documents/upload` | JWT | Upload file (encrypted to S3) |
| GET | `/api/documents` | JWT | List own + shared documents |
| GET | `/api/documents/download/{id}` | JWT | Get presigned download URL |
| POST | `/api/documents/{id}/share` | JWT | Share file via share code |
| DELETE | `/api/documents/{id}` | JWT | Delete own document |
| GET | `/api/admin/stats` | ADMIN | Dashboard statistics |
| GET | `/api/admin/users` | ADMIN | List all users |
| DELETE | `/api/admin/users/{id}` | ADMIN | Delete user + their files |
| PUT | `/api/admin/users/{id}/role` | ADMIN | Update user role |
| GET | `/api/admin/documents` | ADMIN | List all documents |

### Role-Based Access Control
- **`ROLE_USER`**: Upload, download, share, and delete own documents. Download documents shared with them.
- **`ROLE_ADMIN`**: Full system access — manage users, roles, and all documents.

---

## 🚢 Comprehensive Deployment Setup (AWS EC2)

This project contains a fully automated deployment pipeline (`deploy.sh`) to publish the application to an AWS EC2 Ubuntu instance.

### 1. Creating the EC2 Instance
1. Log into the AWS Console and navigate to **EC2**.
2. Click **Launch Instance** and select **Ubuntu 24.04 LTS** (Free Tier Eligible).
3. Select Instance Type: **t2.micro** or **t3.micro**.
4. **Key Pair:** Create a new RSA `.pem` key pair and download it. Store it safely (e.g., `key/doc-portal-key.pem`).
5. **Network Settings:** Check the boxes to allow:
   - SSH traffic from anywhere (0.0.0.0/0)
   - HTTP traffic from the internet
   - HTTPS traffic from the internet
6. Click **Launch Instance**. Copy the public IPv4 address of the new instance.

### 2. Creating & Configuring AWS S3
AWS S3 is used as the highly secure, encrypted storage backend for all user files. Spring Boot connects directly to this bucket.

**A. Create the Bucket:**
1. In the AWS Console, search for **S3** and click **Create bucket**.
2. Give it a globally unique name (e.g., `my-secure-portal-bucket-2026`).
3. Under **Block Public Access settings for this bucket**, leave **Block all public access enabled**. (Security Feature: Files are never publicly readable. They are accessed securely via programmatic Presigned URLs generated by Spring Boot).
4. Under **Default encryption**, ensure **Server-side encryption with Amazon S3 managed keys (SSE-S3)** is enabled.
5. Click **Create bucket**.

**B. Create the S3 IAM User (Programmatic Access):**
1. Search for **IAM** in AWS Console and click **Users** -> **Create user**.
2. Name it (e.g. `doc-portal-backend`). Do not check the AWS Management Console access box.
3. For Permissions, choose **Attach policies directly** and search for `AmazonS3FullAccess` and attach it.
4. Once created, click on the user -> **Security credentials** -> **Create access key**.
5. Select "Application running outside AWS", and copy the **Access Key** and **Secret Key**. You must put these into your Spring Boot `backend/.env` file!

**C. S3 CORS Policy (Crucial for Downloads):**
Because downloading bypasses the backend and streams directly between the User's Browser and AWS S3, you must configure CORS on the bucket.
1. Go back to your bucket in **S3** -> **Permissions** -> Scroll to **Cross-origin resource sharing (CORS)** and click **Edit**.
2. Paste the following JSON strictly, replacing `<EC2_IP>` with your instance's IP:
```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
        "AllowedOrigins": [
            "http://<EC2_IP>",
            "http://localhost:5173"
        ],
        "ExposeHeaders": ["Content-Disposition", "Content-Type", "ETag"],
        "MaxAgeSeconds": 3600
    }
]
```

### 3. Executing the Automated Deployment
The `deploy/deploy.sh` script automates the entire process of compiling, transmitting, and configuring the server.

1. Open `deploy/deploy.sh` locally.
2. Edit the variables at the top of the file:
```shell
EC2_USER="ubuntu"
EC2_HOST="<YOUR_EC2_IP>"
PEM_KEY="path/to/your-key.pem"
```
3. Run the deployment script from your terminal:
```bash
cd deploy
./deploy.sh
```

#### What happens during the deployment script?
1. **Local Compilation:** The script runs `mvnw package` to generate the Spring Boot `.jar` and `vite build` to compile the React SPA *on your local PC*. This avoids freezing the low-RAM EC2 micro-instance.
2. **Secure Transmission:** It uses `scp` and your `.pem` key to securely copy the built `.jar`, the `dist/` React folder, your `.env` secrets, and configuration files to the EC2 server.
3. **Environment Setup:** It runs `setup-ec2.sh` on the server to install Java 17 and Nginx.
4. **Service Hardening:** It registers Spring Boot as a systemd service (`secure-doc-portal.service`) with `ProtectSystem=strict` and `PrivateTmp=true` to ensure maximum OS-level isolation against backend intrusions.
5. **Nginx Reverse Proxy:** It applies `nginx.conf` and Restarts Nginx.

### 4. Architecture on the Server
Once live, traffic flows intelligently through the EC2 instance:
```text
User Browser   ===>   Nginx (Port 80)
                             │
                             ├── /        ==> Serves static React files (HTML/JS/CSS)
                             │
                             └── /api/*   ==> Proxies reverse traffic to Spring Boot (Port 8080)
                                                    │
                   ┌────────────────────────────────┴───────────────┐
                   │                                                │
         PostgreSQL (Supabase)                           AWS S3 (Encrypted Storage)
```

### 5. Managing Your EC2 Instance (Stopping & Restarting)

If you **Stop** your EC2 instance from the AWS Console to save billing costs and later **Start** it again, **AWS will assign it a brand new Public IPv4 address.** 

When this happens, you must update two parameters:
1. **AWS S3 CORS:** Go back to your S3 bucket permissions and replace the old IP in `AllowedOrigins` with the new one.
2. **Accessing the Site:** You do **not** need to rebuild the project or change any frontend code. Because the application was engineered using relative proxy paths (`/api`), the React app will dynamically adjust. Simply browse to `http://<NEW_IP>`.

*Tip: If you want to push new code updates later using `./deploy.sh`, remember to update `EC2_HOST="<NEW_IP>"` in the script first!*

---

## 📄 License
This project is licensed under the MIT License.
