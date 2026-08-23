

# RBAC Access Control System

A security-focused Role-Based Access Control (RBAC) system built with FastAPI, SQLAlchemy, JWT authentication, and a custom cyber-security themed frontend.

The project was built to demonstrate practical authentication, authorization, permission enforcement, audit logging, and security testing against common web application risks.

---

## Features

- JWT-based authentication
- Secure password hashing
- User registration and login
- Role-Based Access Control (RBAC)
- Many-to-many user/role relationships
- Many-to-many role/permission relationships
- Permission-based API authorization
- Object-level user access testing
- User management
- Audit logging
- Protected audit log access
- Role and permission management views
- Cyber-security themed frontend
- Automated RBAC tests
- Security testing based on OWASP Top 10 categories

---

## Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT
- SQLite

### Frontend
- HTML
- CSS
- JavaScript
- Canvas-based cyber visual effects

### Testing & Security
- Pytest
- curl
- JWT tampering tests
- Authorization testing
- IDOR/BOLA testing
- Injection testing
- Security configuration testing
- Dependency auditing

---

## Architecture

```text
                    ┌─────────────────────┐
                    │      Frontend       │
                    │ HTML / CSS / JS     │
                    └──────────┬──────────┘
                               │
                               │ HTTP + JWT
                               ▼
                    ┌─────────────────────┐
                    │      FastAPI        │
                    │      API Layer      │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        Authentication       RBAC          Audit Logs
              │                │                │
              │                │                │
              └────────────────┼────────────────┘
                               ▼
                    ┌─────────────────────┐
                    │     SQLAlchemy      │
                    │       SQLite        │
                    └─────────────────────┘
