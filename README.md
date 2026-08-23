# 🟢 RBAC Access Control System

<p align="center">
  <strong>Secure Authentication • Role-Based Authorization • Permission Management • Audit Logging</strong>
</p>

<p align="center">
  A full-stack cybersecurity project built with FastAPI and a dark green security-dashboard interface.
</p>

<p align="center">

![Python](https://img.shields.io/badge/Python-3.x-00ff88?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-API-00ff88?style=for-the-badge&logo=fastapi&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-ORM-00ff88?style=for-the-badge)
![JWT](https://img.shields.io/badge/JWT-Authentication-00ff88?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![bcrypt](https://img.shields.io/badge/bcrypt-Password_Hashing-00ff88?style=for-the-badge)
![Pytest](https://img.shields.io/badge/Pytest-6_Passed-00ff88?style=for-the-badge)

</p>

---

## ⚡ Overview

**RBAC Access Control System** is a security-focused web application designed to demonstrate practical authentication, authorization, role-based access control, permission enforcement, and audit logging.

The project separates authentication from authorization and keeps the backend as the actual security boundary.

---

# 👨‍💻 Author

## Prathamesh Dhawale

**Cybersecurity • VAPT • SOC**

GitHub:

https://github.com/Ph4ntomMesh

---

<p align="center">

🟢 **AUTHENTICATE → AUTHORIZE → AUDIT** 🟢

<strong>ACCESS CONTROLLED</strong>

</p>


```text
                         ┌──────────────────┐
                         │       USER       │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │ AUTHENTICATION   │
                         │   JWT / bcrypt   │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │      ROLE        │
                         │ Admin / Manager  │
                         │ Employee/Auditor │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │   PERMISSIONS    │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │ PROTECTED API    │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │   AUDIT LOGGING  │
                         └──────────────────┘
