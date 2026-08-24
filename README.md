# 🟢 RBAC Access Control System

### Secure Authentication • Role-Based Authorization • Permission Management • Audit Logging

A full-stack **Role-Based Access Control (RBAC)** system built with FastAPI, SQLAlchemy, JWT authentication, bcrypt password hashing, and a cybersecurity-focused web dashboard.

The system demonstrates secure authentication, server-side authorization, least-privilege access, administrative user provisioning, audit logging, input validation, security headers, and automated security testing.

---

# ✨ Key Features

## 🔐 Authentication

- Secure user registration
- Secure login
- JWT Bearer authentication
- JWT expiration
- bcrypt password hashing
- Active/inactive account control
- Current-user endpoint
- Invalid credential handling
- Email validation
- Password validation
- Protected API endpoints

---

## 👑 Role-Based Access Control

The application uses roles to group permissions and enforce access to protected resources.

Supported roles:

| Role | Description |
|---|---|
| 🟢 **Admin** | Full system administration |
| 🟡 **Manager** | User management without Admin-role assignment |
| 🔵 **Employee** | Basic application access |
| 🟣 **Auditor** | User and audit visibility |

---

## 🔑 Permission-Based Authorization

Permissions are checked server-side using the RBAC permission layer.

Example:

```python
require_permission("users.create")


👤 Admin User Provisioning

Administrators can create users directly from the security dashboard.

                    ADMIN
                      │
                      ▼
                CREATE USER
                      │
          ┌───────────┼───────────┐
          ▼           ▼           ▼
      Username      Email       Password
                      │
                      ▼
                    Role
          ┌───────────┼───────────┐
          ▼           ▼           ▼
        Admin      Manager     Employee
                                 │
                              Auditor

The backend prevents non-Admin users from assigning the Admin role.

Example:

Manager
   │
   └── Attempt to create Admin
                │
                ▼
          403 Forbidden

This restriction is enforced by the API and cannot be bypassed simply by modifying the frontend.

🟢 Security Dashboard

The frontend uses a dark green cybersecurity / terminal-inspired visual theme.

The dashboard provides:

User management
User statistics
Role-aware navigation
Permission visibility
Audit visibility
Admin user provisioning
Account status
Access indicators
Security telemetry
Role and permission information

Navigation is restricted based on the authenticated user's role and permissions.

👑 Role & Permission Matrix
Permission	Admin	Manager	Employee	Auditor
users.read	✅	✅	✅	✅
users.create	✅	✅	❌	❌
users.update	✅	✅	❌	❌
users.delete	✅	❌	❌	❌
roles.read	✅	✅	❌	❌
roles.create	✅	❌	❌	❌
roles.update	✅	❌	❌	❌
roles.delete	✅	❌	❌	❌
permissions.read	✅	✅	❌	❌
audit.read	✅	❌	❌	✅
🏗️ Architecture Overview

The system consists of four primary layers:

┌─────────────────────────────────────────┐
│              WEB DASHBOARD              │
│            HTML / CSS / JS              │
│      Role-aware security interface      │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│                FASTAPI                  │
│       Authentication + API Routes       │
│          Input Validation               │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│             RBAC ENGINE                 │
│       Roles + Permissions + Rules       │
│          require_permission()           │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│            SQLALCHEMY ORM               │
│     Users / Roles / Permissions         │
│             Audit Logs                  │
└─────────────────────────────────────────┘
🔒 Security Architecture

Authentication and authorization are deliberately separated.

                    HTTP REQUEST
                         │
                         ▼
                ┌─────────────────┐
                │ JWT Verification │
                └────────┬────────┘
                         │
                         ▼
                ┌─────────────────┐
                │ Current User    │
                │   Resolution    │
                └────────┬────────┘
                         │
                         ▼
                ┌─────────────────┐
                │ Permission      │
                │     Check       │
                └────────┬────────┘
                         │
                  ┌──────┴──────┐
                  │             │
                ALLOW          DENY
                  │             │
                  ▼             ▼
               API Logic      403
                  │
                  ▼
             Audit Logging
🛡️ Security Controls
Authentication

The application implements:

JWT signature verification
JWT expiration
Bearer-token authentication
Disabled-account rejection
Invalid-token rejection

Protected endpoints require:

Authorization: Bearer <JWT>
Password Security

Passwords are never stored as plaintext.

The application uses:

Plaintext Password
        │
        ▼
      bcrypt
        │
        ▼
   Password Hash
        │
        ▼
     Database

Password verification is performed against the stored hash during authentication.

Input Validation

Pydantic validation is used for:

Username length
Email format
Password validation
Request structure
Role values

Invalid requests are rejected before protected operations are performed.

Authorization

Protected endpoints use server-side permission checks.

Example:

current_user: User = Depends(
    require_permission("users.create")
)

Authorization is therefore enforced by the backend rather than relying on frontend controls.

Admin Role Protection

The API specifically prevents non-Admin users from assigning the Admin role.

Example:

Manager
   │
   ▼
POST /users
role = Admin
   │
   ▼
Backend authorization
   │
   ▼
403 Forbidden
Security Headers

Responses include:

X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: no-referrer
CORS

The application restricts browser origins rather than allowing arbitrary origins.

Audit Logging

Authorization and security-related events can be recorded with:

Actor
Action
Target
Result
IP address
Details
Timestamp

Results can include:

ALLOW
DENY
🧪 Security Testing

Automated tests are included with the project.

Current test result:

6 passed

The test suite covers:

Employee user access
Employee deletion restrictions
Admin deletion permissions
Inactive-user login rejection
RBAC permission enforcement
Protected API behavior
Manual Security Testing

Manual testing was performed against common application security scenarios:

✓ Unauthenticated API access
✓ JWT authentication
✓ JWT validation
✓ HTTP method restrictions
✓ Input validation
✓ SQL-injection-style input
✓ Privilege escalation attempts
✓ Admin role assignment restrictions
✓ Security response headers
Unauthenticated Access Test

Example:

curl -i http://127.0.0.1:8000/users

Expected:

401 Unauthorized
Unsupported HTTP Method Test

Example:

curl -i -X PATCH http://127.0.0.1:8000/users

Expected:

405 Method Not Allowed
Privilege Escalation Test

A Manager attempting to create an Admin user:

Manager
   │
   ▼
POST /users
role = Admin
   │
   ▼
Backend authorization
   │
   ▼
403 Forbidden

This confirms that the Admin-role restriction is enforced server-side.

🌐 API Endpoints
Authentication
POST /auth/register
POST /auth/login
GET  /auth/me
Users
GET    /users
GET    /users/{user_id}
POST   /users
DELETE /users/{user_id}
Roles
GET /roles
Permissions
GET /permissions
Audit
GET /audit-logs

Protected endpoints require:

Authorization: Bearer <JWT>
📁 Project Structure
rbac-access-control-system/
│
├── app/
│   ├── auth/
│   │   ├── dependencies.py
│   │   ├── routes.py
│   │   └── security.py
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   └── rbac.py
│   │
│   ├── rbac/
│   │   └── permissions.py
│   │
│   ├── routes/
│   │   ├── audit.py
│   │   ├── permissions.py
│   │   ├── roles.py
│   │   └── users.py
│   │
│   ├── schemas/
│   │   └── auth.py
│   │
│   ├── config.py
│   ├── database.py
│   ├── init_db.py
│   └── main.py
│
├── frontend/
│   ├── app.js
│   ├── index.html
│   └── style.css
│
├── tests/
│   ├── conftest.py
│   └── test_rbac.py
│
├── .env.example
├── .gitignore
├── requirements.txt
├── README.md
└── USER_GUIDE.md
⚙️ Installation & Setup
1. Prerequisites

You need:

Python 3
Git
A modern web browser

The project is designed to run locally.

2. Clone the Repository
git clone https://github.com/Ph4ntomMesh/Role-Based-Access-Control-System.git
cd Role-Based-Access-Control-System

If the project already exists locally:

cd ~/rbac-access-control-system
3. Create a Virtual Environment
Linux / Kali
python3 -m venv .venv
source .venv/bin/activate
Windows
python -m venv .venv
.venv\Scripts\activate
4. Install Dependencies
pip install -r requirements.txt
5. Configure Environment Variables

Copy the example configuration:

cp .env.example .env

Edit the configuration:

nano .env

Configure the required application secrets.

Example:

SECRET_KEY=replace-with-a-strong-random-secret
Important

Never commit the real .env file.

Only .env.example should be included in the repository.

🚀 Running the Application
Backend

Activate the virtual environment:

source .venv/bin/activate

Start FastAPI:

uvicorn app.main:app \
    --host 127.0.0.1 \
    --port 8000 \
    --reload

Backend:

http://127.0.0.1:8000
Frontend

Open another terminal:

cd ~/rbac-access-control-system

Start the frontend:

python -m http.server 5500 \
    --bind 127.0.0.1 \
    --directory frontend

Frontend:

http://127.0.0.1:5500

Open the frontend URL in your browser.

❤️ Health Check

With the backend running:

curl http://127.0.0.1:8000/health

Expected:

{
  "status": "healthy"
}
👤 Using the Dashboard

Open:

http://127.0.0.1:5500

Log in using a valid account.

The available interface depends on the authenticated user's role.

🟢 Admin
Dashboard
Users
Roles
Permissions
Audit
Create User
Delete User
🟡 Manager
Dashboard
Users

Managers have user-management permissions but cannot assign the Admin role or delete users.

🔵 Employee
Dashboard
Users

Employees have basic read access.

🟣 Auditor
Dashboard
Users
Audit

Auditors have audit visibility.

🧑‍💻 Development

Activate the environment:

source .venv/bin/activate

Run the test suite:

pytest -q

Check Git formatting:

git diff --check

Check repository status:

git status
🧪 Testing Workflow

Recommended development workflow:

Modify Code
    │
    ▼
Run Tests
    │
    ▼
pytest -q
    │
    ▼
Check Formatting
    │
    ▼
git diff --check
    │
    ▼
Review Changes
    │
    ▼
Commit
    │
    ▼
Push
🔍 Security Testing Checklist

Before releasing changes:

[ ] Unauthenticated requests are rejected
[ ] Invalid JWTs are rejected
[ ] Expired JWTs are rejected
[ ] Inactive users cannot authenticate
[ ] Employees cannot perform privileged actions
[ ] Managers cannot assign the Admin role
[ ] Admin-only operations remain protected
[ ] Invalid roles are rejected
[ ] Duplicate users are rejected
[ ] Invalid email input is rejected
[ ] Unsupported HTTP methods are rejected
[ ] Security headers are present
[ ] Audit events are recorded where applicable
[ ] Automated tests pass
🧰 Technology Stack
Layer	Technology
Backend	FastAPI
Language	Python
ORM	SQLAlchemy
Database	SQLite
Authentication	JWT
Password Hashing	bcrypt
Validation	Pydantic
Frontend	HTML / CSS / JavaScript
Testing	Pytest
ASGI Server	Uvicorn
🎯 Security Goals

The goal of this project is to demonstrate practical defense-in-depth controls for common web application security risks.

The project focuses on:

Authentication
      +
Authorization
      +
Role-Based Access Control
      +
Least Privilege
      +
Input Validation
      +
Audit Logging
      +
Security Headers
      +
Automated Testing

The project does not claim to be immune to every vulnerability or zero-day.

It demonstrates practical controls designed to reduce risks involving:

Authentication bypass
Broken authorization
Privilege escalation
Improper input handling
Unauthorized resource access
Information disclosure
Weak password storage
Missing security headers
🔮 Future Improvements

Potential improvements include:

Refresh-token rotation
Rate limiting
Brute-force protection
Multi-factor authentication
Password reset workflow
PostgreSQL deployment
Redis-backed session infrastructure
Docker deployment
CI/CD security testing
Dependency vulnerability scanning
Expanded API security tests
Security monitoring and alerting
More comprehensive audit controls
🤝 Contribution

Contributions and improvements are welcome.

Create a feature branch:

git checkout -b feature/my-feature

Make your changes:

git add .
git commit -m "Describe your change"
git push origin feature/my-feature

Then open a Pull Request on GitHub.

📖 Documentation

For step-by-step instructions on installing and using the application, see:

USER_GUIDE.md

The User Guide covers:

Installation
Environment setup
Starting the backend
Starting the frontend
Login
Dashboard usage
Creating users
Role behavior
Audit logs
Troubleshooting
Running tests
⚠️ Security Disclaimer

This project is intended for educational, development, and authorized security-testing purposes.

Only test the application and its APIs in environments you own or have explicit authorization to assess.

Do not use the project to access systems, accounts, networks, or data without permission

--- 

# 👨‍💻 Author

## Prathamesh Dhawale

**Cybersecurity • VAPT • SOC**

🔗 [GitHub — Ph4ntomMesh](https://github.com/Ph4ntomMesh/Role-Based-Access-Control-System)

---

### 🟢 AUTHENTICATE → AUTHORIZE → AUDIT 🟢

**ACCESS CONTROLLED**
