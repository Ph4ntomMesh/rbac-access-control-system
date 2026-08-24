# 🟢 Role-Based Access Control System
## Beginner User Guide

---

## 1. What You Need

Before starting, make sure you have:

- Python 3 installed
- Git installed
- The project downloaded/cloned
- A terminal
- A web browser

This guide assumes the project is located at:

```text
~/rbac-access-control-system
2. Download the Project

If you are cloning the project for the first time:

git clone https://github.com/CyArt-Tech/Role-Based-Access-Control-System.git
cd Role-Based-Access-Control-System

If you already have the project:

cd ~/rbac-access-control-system
3. Create a Python Virtual Environment

From inside the project directory:

python3 -m venv .venv

Activate it:

source .venv/bin/activate

After activation, your terminal should show something similar to:

(.venv)
4. Install the Required Packages

Make sure the virtual environment is active:

source .venv/bin/activate

Install the project dependencies:

pip install -r requirements.txt

If the project is already installed and you want to make sure dependencies are current:

pip install -r requirements.txt
5. Configure the Environment

Copy the example environment file:

cp .env.example .env

Open it:

nano .env

Set the required local configuration.

For example:

SECRET_KEY=replace-with-a-strong-random-secret

Save:

Ctrl+O
Enter
Ctrl+X
Important

Do not upload the real .env file to GitHub.

The .env file may contain secrets.

6. Initialize the Database

From the project directory:

source .venv/bin/activate
python -m app.init_db

If your project already contains an initialized database, do not repeatedly recreate it unless you intentionally want to reset the local environment.

7. Start the Backend

Open Terminal 1.

Go to the project:

cd ~/rbac-access-control-system

Activate the environment:

source .venv/bin/activate

Start FastAPI:

uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

Keep this terminal open.

You should see:

Uvicorn running on http://127.0.0.1:8000

You should also see:

Application startup complete.
8. Check That the Backend Works

Open Terminal 2.

Run:

curl http://127.0.0.1:8000/health

Expected response:

{"status":"healthy"}

If you receive this response, the backend is running correctly.

9. Start the Frontend

Keep the backend running.

In Terminal 2, run:

cd ~/rbac-access-control-system

Start the frontend:

python -m http.server 5500 --bind 127.0.0.1 --directory frontend

Keep this terminal open.

You should see something similar to:

Serving HTTP on 127.0.0.1 port 5500
10. Open the Website

Open your browser.

Go to:

http://127.0.0.1:5500

The RBAC security dashboard should load.

11. Login

Enter the email and password of an existing account.

After successful authentication, the dashboard loads according to the user's permissions.

The application uses JWT bearer authentication.

12. Dashboard

After login, the dashboard displays information available to the current user.

Depending on the user's role, the dashboard can show:

User statistics
Users
Roles
Permissions
Audit information
Security activity
User management controls

Not every user receives the same controls.

13. Users

Open:

Users

The Users section displays:

ID
Username
Email
Role
Account status
Available actions

Click:

↻ Refresh

to reload the current users.

14. Create a User
Admin Users

An Admin can create users from the dashboard.

Look for:

+ Create User

Click it.

You will be asked for:

Username

Example:

john
Email

Example:

john@example.com
Password

Example:

StrongPass123!

Use a strong password for real accounts.

Role

Select the required role:

Admin
Manager
Employee
Auditor

Click:

Create User

The new user should appear in the Users list.

15. Admin Role

The Admin role has the highest privileges.

An Admin can generally:

View users
Create users
Assign roles
Assign the Admin role
Delete users
View roles
View permissions
View audit information

Only trusted users should receive the Admin role.

16. Manager Role

A Manager can:

View users
Create users
Update users
View roles
View permissions

A Manager cannot assign the Admin role.

If a Manager attempts to create an Admin account, the backend rejects the request.

Expected response:

403 Forbidden
17. Employee Role

An Employee has basic access.

Employees can:

View users

Employees do not receive administrative user-management controls.

18. Auditor Role

An Auditor is intended for monitoring and reviewing activity.

An Auditor can:

View users
View audit logs

An Auditor does not receive normal administrative user-management privileges.

19. Delete a User

Deleting users is an administrative operation.

For an Admin:

Open Users
Find the target user
Click DELETE
Confirm the deletion

The Users list will refresh after a successful deletion.

An Admin cannot delete their own account.

20. Audit Logs

Users with audit access can open:

Audit

Audit information can include:

Action
Result
Target
IP address
Details
Timestamp

Authorization results can appear as:

ALLOW

or:

DENY

Audit logs help administrators and auditors review security-related activity.

21. Roles and Permissions

The application uses roles to group permissions.

The main roles are:

Admin
Manager
Employee
Auditor

Permissions include operations such as:

users.read
users.create
users.update
users.delete
roles.read
roles.create
roles.update
roles.delete
permissions.read
audit.read

A user's effective access depends on the permissions provided by their assigned role.

22. Understanding Access Errors
401 Unauthorized

Example:

401 Unauthorized

This normally means the request does not contain valid authentication credentials.

Possible causes:

Not logged in
Missing token
Invalid token
Expired token
403 Forbidden

Example:

403 Forbidden

This means the user is authenticated but does not have permission to perform the requested operation.

Example:

Manager → Attempt to assign Admin role
                 ↓
          403 Forbidden
404 Not Found

Example:

404 Not Found

The requested resource does not exist.

409 Conflict

Example:

409 Conflict

This can happen when attempting to create a user with a username or email that already exists.

23. Health Check

With the backend running:

curl http://127.0.0.1:8000/health

Expected:

{"status":"healthy"}

You can also visit:

http://127.0.0.1:8000/health
24. Running the Tests

Activate the virtual environment:

cd ~/rbac-access-control-system
source .venv/bin/activate

Run:

pytest -q

A successful test run should show:

6 passed
25. Common Problem: Port 8000 Already in Use

If you see:

[Errno 98] Address already in use

check whether the backend is already running:

curl http://127.0.0.1:8000/health

If you receive:

{"status":"healthy"}

the backend is already running.

Do not start another backend instance.

26. Common Problem: Port 5500 Already in Use

Check:

curl -I http://127.0.0.1:5500

If you receive a successful HTTP response, the frontend may already be running.

If nothing is listening on the port, start it again:

python -m http.server 5500 --bind 127.0.0.1 --directory frontend
27. Frontend Loads but Login Does Not Work

Check the backend first:

curl http://127.0.0.1:8000/health

You should receive:

{"status":"healthy"}

If the backend is not running, start it:

cd ~/rbac-access-control-system
source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
28. Access Denied

If you receive:

403 Forbidden

check the role of the account you are using.

The frontend may hide controls that your account does not have permission to use.

The backend is the final authorization layer.

29. Stop the Backend

Go to the terminal running Uvicorn.

Press:

Ctrl+C
30. Stop the Frontend

Go to the terminal running the Python HTTP server.

Press:

Ctrl+C

Both servers will stop.

31. Quick Start After Installation

Once the project is already configured, you only need two terminals.

Terminal 1 — Backend
cd ~/rbac-access-control-system
source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
Terminal 2 — Frontend
cd ~/rbac-access-control-system
python -m http.server 5500 --bind 127.0.0.1 --directory frontend
Browser

Open:

http://127.0.0.1:5500

Then:

Login
  ↓
Dashboard
  ↓
Use the features available to your role
32. Basic Role Summary
Role	Main Access
Admin	Full administration
Manager	User management without Admin-role assignment
Employee	Basic user access
Auditor	User and audit visibility
33. Security Note

The frontend controls what is displayed, but it is not the security boundary.

Authorization is enforced by the backend.

A user cannot gain additional privileges simply by changing frontend JavaScript or manually sending an API request.

34. Project Shutdown

When finished using the application:

Stop the frontend with Ctrl+C
Stop the backend with Ctrl+C
Close the terminal windows if required

The project files and database remain on the machine.

35. Quick Reference
Backend
cd ~/rbac-access-control-system
source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
Frontend
cd ~/rbac-access-control-system
python -m http.server 5500 --bind 127.0.0.1 --directory frontend
Website
http://127.0.0.1:5500
Health Check
curl http://127.0.0.1:8000/health
Tests
pytest -q
Stop
Ctrl+C
