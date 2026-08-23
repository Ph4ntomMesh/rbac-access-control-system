const API = "http://127.0.0.1:8000";

let token = sessionStorage.getItem("rbac_token");
let currentUser = null;

    updateNavigationVisibility();



/* ---------------------------
   SIDEBAR NAVIGATION
---------------------------- */

function updateCreateUserButton() {
    const button =
        document.getElementById("create-user-btn");

    if (!button || !currentUser) {
        return;
    }

    button.style.display =
        currentUser.roles.includes("Admin")
            ? "inline-block"
            : "none";
}


function openCreateUserModal() {
    if (
        !currentUser ||
        !currentUser.roles.includes("Admin")
    ) {
        alert("ACCESS DENIED — INSUFFICIENT PERMISSIONS");
        return;
    }

    const modal =
        document.getElementById("create-user-modal");

    const message =
        document.getElementById("create-user-message");

    modal.style.display = "block";
    message.style.display = "none";

    document.getElementById(
        "create-user-form"
    ).reset();

    const adminOption =
        document.getElementById("admin-role-option");

    adminOption.style.display =
        currentUser.roles.includes("Admin")
            ? "block"
            : "none";
}


function closeCreateUserModal() {
    document.getElementById(
        "create-user-modal"
    ).style.display = "none";
}


async function createUser(event) {
    event.preventDefault();

    if (
        !currentUser ||
        !currentUser.roles.includes("Admin")
    ) {
        alert("ACCESS DENIED — INSUFFICIENT PERMISSIONS");
        return;
    }

    const username =
        document.getElementById(
            "create-username"
        ).value.trim();

    const email =
        document.getElementById(
            "create-email"
        ).value.trim();

    const password =
        document.getElementById(
            "create-password"
        ).value;

    const role =
        document.getElementById(
            "create-role"
        ).value;

    const message =
        document.getElementById(
            "create-user-message"
        );

    message.style.display = "block";
    message.textContent =
        "CREATING USER...";

    const response =
        await apiRequest(
            "/users",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    role
                })
            }
        );

    if (response.ok) {
        addTelemetry(
            "ALLOW",
            `user created → ${username}`
        );

        alert(
            "ACCESS GRANTED — USER CREATED"
        );

        closeCreateUserModal();
        await loadUsers();

        return;
    }

    let errorMessage =
        `CREATE FAILED (${response.status})`;

    try {
        const data =
            await response.json();

        if (data.detail) {
            errorMessage =
                data.detail;
        }
    } catch (error) {
        // Keep generic error message.
    }

    addTelemetry(
        "DENY",
        `user creation failed → ${errorMessage}`
    );

    message.textContent =
        errorMessage;
}


function updateNavigationVisibility() {
    if (!currentUser) {
        return;
    }

    const isAdmin =
        currentUser.roles.includes("Admin");

    const isAuditor =
        currentUser.roles.includes("Auditor");

    const rolesNav =
        document.querySelector(
            '.nav-item[data-section="roles"]'
        );

    const permissionsNav =
        document.querySelector(
            '.nav-item[data-section="permissions"]'
        );

    const auditNav =
        document.querySelector(
            '.nav-item[data-section="audit"]'
        );

    if (rolesNav) {
        rolesNav.style.display =
            isAdmin ? "" : "none";
    }

    if (permissionsNav) {
        permissionsNav.style.display =
            isAdmin ? "" : "none";
    }

    if (auditNav) {
        auditNav.style.display =
            isAdmin || isAuditor ? "" : "none";
    }
}


document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", async () => {
        const section = item.dataset.section;

        document.querySelectorAll(".nav-item").forEach(nav => {
            nav.classList.remove("active");
        });

        item.classList.add("active");

        if (section === "dashboard") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (section === "users") {
            const users = document.getElementById("users-container");
            if (users) {
                users.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }
        }

        if (section === "audit") {
            await showAuditLogs();
        }

        if (section === "roles" || section === "permissions") {
            showComingSoon(section);
        }
    });
});


async function showAuditLogs() {
    const content = document.querySelector(".dashboard-content");

    if (!content) return;

    let panel = document.getElementById("audit-section");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "audit-section";
        panel.className = "panel";
        content.prepend(panel);
    }

    panel.innerHTML = `
        <div class="panel-header">
            <div>
                <div class="panel-label">SECURITY ACTIVITY</div>
                <h3>Audit logs</h3>
            </div>
            <button class="ghost-btn" onclick="showAuditLogs()">
                Refresh
            </button>
        </div>

        <div id="audit-container">
            Loading activity...
        </div>
    `;

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const response = await apiRequest("/audit-logs");

        if (!response.ok) {
            throw new Error("Unable to load audit logs");
        }

        const logs = await response.json();
        const container = document.getElementById("audit-container");

        if (!logs.length) {
            container.innerHTML = "No security activity yet.";
            return;
        }

        container.innerHTML = `
            <div class="audit-list">
                ${logs.map(log => `
                    <div class="audit-row">

                        <div class="audit-result ${
                            log.result === "ALLOW"
                                ? "audit-allow"
                                : "audit-deny"
                        }">
                            ${escapeHtml(log.result)}
                        </div>

                        <div class="audit-main">
                            <strong>
                                ${escapeHtml(log.action)}
                            </strong>

                            <span>
                                User #${escapeHtml(
                                    String(log.actor_user_id)
                                )}

                                ${
                                    log.target_id !== null
                                        ? ` · Target #${escapeHtml(
                                            String(log.target_id)
                                        )}`
                                        : ""
                                }
                            </span>
                        </div>

                        <div class="audit-details">
                            ${escapeHtml(log.details || "")}
                        </div>

                    </div>
                `).join("")}
            </div>
        `;

    } catch (error) {
        document.getElementById("audit-container").innerHTML =
            "Unable to load security activity.";
    }
}


async function showComingSoon(section) {

    if (section !== "roles") {
        showPermissionsSection();
        return;
    }

    const content =
        document.querySelector(".dashboard-content");

    if (!content) return;

    let panel =
        document.getElementById("section-message");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "section-message";
        panel.className = "panel";
        content.prepend(panel);
    }

    panel.innerHTML = `
        <div class="panel-header">
            <div>
                <div class="panel-label">ACCESS MANAGEMENT</div>
                <h3>Roles</h3>
            </div>

            <button
                class="ghost-btn"
                onclick="showComingSoon('roles')"
            >
                Refresh
            </button>
        </div>

        <div id="roles-container">
            Loading roles...
        </div>
    `;

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const response = await apiRequest("/roles");

        if (!response.ok) {
            throw new Error("Unable to load roles");
        }

        const roles = await response.json();

        document.getElementById("roles-container").innerHTML = `
            <div class="roles-list">

                ${roles.map(role => `
                    <div class="role-card">

                        <div class="role-card-header">
                            <div>
                                <strong>
                                    ${escapeHtml(role.name)}
                                </strong>

                                <span>
                                    ${role.users} user${role.users === 1 ? "" : "s"}
                                </span>
                            </div>
                        </div>

                        <p>
                            ${escapeHtml(
                                role.description || "No description"
                            )}
                        </p>

                        <div class="permission-tags">
                            ${role.permissions.map(permission => `
                                <span class="permission-tag">
                                    ${escapeHtml(permission)}
                                </span>
                            `).join("")}
                        </div>

                    </div>
                `).join("")}

            </div>
        `;

    } catch (error) {
        document.getElementById("roles-container").innerHTML = `
            <div class="loading">
                Unable to load roles.
            </div>
        `;
    }
}


async function showPermissionsSection() {

    const content =
        document.querySelector(".dashboard-content");

    if (!content) return;

    let panel =
        document.getElementById("section-message");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "section-message";
        panel.className = "panel";
        content.prepend(panel);
    }

    panel.innerHTML = `
        <div class="panel-header">
            <div>
                <div class="panel-label">ACCESS MANAGEMENT</div>
                <h3>Permissions</h3>
            </div>
        </div>

        <div id="permissions-container">
            Loading permissions...
        </div>
    `;

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const response =
            await apiRequest("/permissions");

        if (!response.ok) {
            throw new Error("Unable to load permissions");
        }

        const permissions =
            await response.json();

        document.getElementById(
            "permissions-container"
        ).innerHTML = `
            <div class="roles-list">

                ${permissions.map(permission => `
                    <div class="role-card">

                        <strong>
                            ${escapeHtml(permission.name)}
                        </strong>

                        <p>
                            ${escapeHtml(
                                permission.description ||
                                "No description"
                            )}
                        </p>

                        <div class="permission-tags">
                            ${permission.roles.map(role => `
                                <span class="permission-tag">
                                    ${escapeHtml(role)}
                                </span>
                            `).join("")}
                        </div>

                    </div>
                `).join("")}

            </div>
        `;

    } catch (error) {
        document.getElementById(
            "permissions-container"
        ).innerHTML = `
            <div class="loading">
                Unable to load permissions.
            </div>
        `;
    }
}



/* ---------------------------
   CYBER MATRIX
---------------------------- */

const matrix = document.getElementById("matrix");
const matrixCtx = matrix.getContext("2d");

function resizeMatrix() {
    matrix.width = window.innerWidth;
    matrix.height = window.innerHeight;
}

resizeMatrix();
window.addEventListener("resize", resizeMatrix);

const chars =
    "01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%<>[]{}";

let drops = [];

function resetDrops() {
    drops = Array(
        Math.floor(window.innerWidth / 14)
    ).fill(0);
}

resetDrops();

function drawMatrix() {

    matrixCtx.fillStyle = "rgba(2,6,7,.12)";
    matrixCtx.fillRect(
        0,
        0,
        matrix.width,
        matrix.height
    );

    matrixCtx.font = "11px monospace";
    matrixCtx.fillStyle = "#00ff88";

    drops.forEach((y, i) => {

        const text =
            chars[Math.floor(Math.random() * chars.length)];

        matrixCtx.fillText(
            text,
            i * 14,
            y * 14
        );

        if (
            y * 14 > matrix.height &&
            Math.random() > .975
        ) {
            drops[i] = 0;
        }

        drops[i]++;
    });

    requestAnimationFrame(drawMatrix);
}

drawMatrix();


/* ---------------------------
   THREE.JS CORE
---------------------------- */

function createCyberCore(canvasId) {

    const canvas = document.getElementById(canvasId);

    if (!canvas || typeof THREE === "undefined") {
        return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        1000
    );

    camera.position.z = 5;


    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.setSize(
        canvas.clientWidth,
        canvas.clientHeight,
        false
    );


    /* central security object */

    const geometry =
        new THREE.IcosahedronGeometry(1.05, 1);

    const material =
        new THREE.MeshBasicMaterial({
            color: 0x00ff88,
            wireframe: true,
            transparent: true,
            opacity: .8
        });

    const core =
        new THREE.Mesh(geometry, material);

    scene.add(core);


    /* inner sphere */

    const innerGeometry =
        new THREE.IcosahedronGeometry(.55, 1);

    const innerMaterial =
        new THREE.MeshBasicMaterial({
            color: 0x00ff88,
            wireframe: true,
            transparent: true,
            opacity: .25
        });

    const inner =
        new THREE.Mesh(
            innerGeometry,
            innerMaterial
        );

    scene.add(inner);


    /* orbital rings */

    const rings = [];

    for (let i = 0; i < 3; i++) {

        const ringGeometry =
            new THREE.TorusGeometry(
                1.35 + i * .22,
                .008,
                8,
                100
            );

        const ringMaterial =
            new THREE.MeshBasicMaterial({
                color: 0x00ff88,
                transparent: true,
                opacity: .35
            });

        const ring =
            new THREE.Mesh(
                ringGeometry,
                ringMaterial
            );

        ring.rotation.x =
            Math.PI / 2 + i * .35;

        ring.rotation.y =
            i * .6;

        scene.add(ring);

        rings.push(ring);
    }


    /* network particles */

    const particleGeometry =
        new THREE.BufferGeometry();

    const positions = [];

    for (let i = 0; i < 180; i++) {

        positions.push(
            (Math.random() - .5) * 5,
            (Math.random() - .5) * 5,
            (Math.random() - .5) * 4
        );
    }

    particleGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
            positions,
            3
        )
    );

    const particleMaterial =
        new THREE.PointsMaterial({
            color: 0x00ff88,
            size: .018,
            transparent: true,
            opacity: .7
        });

    const particles =
        new THREE.Points(
            particleGeometry,
            particleMaterial
        );

    scene.add(particles);


    /* animation */

    function animate() {

        requestAnimationFrame(animate);

        core.rotation.x += .002;
        core.rotation.y += .006;

        inner.rotation.x -= .004;
        inner.rotation.y -= .003;

        rings.forEach((ring, i) => {
            ring.rotation.z +=
                .0015 + i * .0005;
        });

        particles.rotation.y += .0005;
        particles.rotation.x += .0002;

        renderer.render(
            scene,
            camera
        );
    }

    animate();


    window.addEventListener(
        "resize",
        () => {

            const width =
                canvas.clientWidth;

            const height =
                canvas.clientHeight;

            if (!width || !height) {
                return;
            }

            camera.aspect =
                width / height;

            camera.updateProjectionMatrix();

            renderer.setSize(
                width,
                height,
                false
            );
        }
    );
}


createCyberCore("login-canvas");
createCyberCore("core-canvas");


/* ---------------------------
   API
---------------------------- */

async function apiRequest(path, options = {}) {

    const headers = {
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization =
            `Bearer ${token}`;
    }

    return fetch(
        `${API}${path}`,
        {
            ...options,
            headers
        }
    );
}


/* ---------------------------
   LOGIN
---------------------------- */

async function login(email, password) {

    const response =
        await fetch(
            `${API}/auth/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

    if (!response.ok) {
        throw new Error(
            "Invalid email or password"
        );
    }

    const data =
        await response.json();

    token =
        data.access_token;

    localStorage.setItem(
        "rbac_token",
        token
    );
}


/* ---------------------------
   USER
---------------------------- */

async function loadCurrentUser() {

    const response =
        await apiRequest("/auth/me");

    if (!response.ok) {
        throw new Error(
            "Authentication failed"
        );
    }

    currentUser =
        await response.json();
            updateCreateUserButton();
    document.getElementById(
        "username"
    );

    document.getElementById(
        "welcome-user"
    ).textContent =
        currentUser.username;

    document.getElementById(
        "header-user"
    ).textContent =
        currentUser.username;

    document.getElementById(
        "header-email"
    ).textContent =
        currentUser.email;

    document.getElementById(
        "profile-id"
    ).textContent =
        currentUser.id;

    document.getElementById(
        "profile-email"
    ).textContent =
        currentUser.email;
}


/* ---------------------------
   USERS
---------------------------- */

async function loadUsers() {

    const container =
        document.getElementById(
            "users-container"
        );

    container.innerHTML =
        `<div class="loading">
            QUERYING RBAC USER DATABASE...
        </div>`;

    const response =
        await apiRequest("/users");

    if (!response.ok) {

        container.innerHTML =
            `<div class="loading">
                ACCESS DENIED (${response.status})
            </div>`;

        return;
    }

    const users =
        await response.json();

    document.getElementById(
        "user-count"
    ).textContent =
        users.length;

    const activeUserCount =
        users.filter(user => user.is_active).length;

    const activeCountElement =
        document.getElementById("active-user-count");

    if (activeCountElement) {
        activeCountElement.textContent =
            activeUserCount;
    }


    let html = `
        <table>

            <thead>
                <tr>
                    <th>ID</th>
                    <th>IDENTITY</th>
                    <th>EMAIL</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                </tr>
            </thead>

            <tbody>
    `;


    users.forEach(user => {

        const role = user.roles && user.roles.length
            ? user.roles.join(", ")
            : "No role";

        html += `
            <tr>

                <td>${user.id}</td>

                <td>
                    <strong>
                        ${escapeHtml(
                            user.username
                        )}
                    </strong>
                </td>

                <td>
                    ${escapeHtml(
                        user.email
                    )}
                </td>

                <td>
                    <span class="role">
                        ${role}
                    </span>
                </td>

                <td>
                    <span class="active-status">
                        ● ACTIVE
                    </span>
                </td>

                <td>
                    ${
                        currentUser.permissions.includes("users.delete")
                            ? `
                                <button
                                    class="delete-btn"
                                    onclick="deleteUser(${user.id})"
                                >
                                    DELETE
                                </button>
                            `
                            : `
                                <span class="no-access">
                                    VIEW ONLY
                                </span>
                            `
                    }
                </td>

            </tr>
        `;
    });


    html += `
            </tbody>
        </table>
    `;

    container.innerHTML =
        html;
}


/* ---------------------------
   DELETE
---------------------------- */

async function deleteUser(userId) {

    if (
        !confirm(
            `DELETE USER #${userId}?`
        )
    ) {
        return;
    }

    addTelemetry(
        "RBAC",
        `delete request → user ${userId}`
    );

    const response =
        await apiRequest(
            `/users/${userId}`,
            {
                method: "DELETE"
            }
        );


    if (response.status === 204) {

        addTelemetry(
            "ALLOW",
            `user ${userId} deleted`
        );

        alert(
            "ACCESS GRANTED — USER DELETED"
        );

        await loadUsers();

        return;
    }


    if (response.status === 403) {

        addTelemetry(
            "DENY",
            `delete user ${userId} → insufficient permissions`
        );

        alert(
            "ACCESS DENIED — INSUFFICIENT PERMISSIONS"
        );

        return;
    }


    alert(
        `REQUEST FAILED — HTTP ${response.status}`
    );
}


/* ---------------------------
   TELEMETRY
---------------------------- */

function addTelemetry(
    type,
    message
) {

    const feed =
        document.getElementById(
            "terminal-feed"
        );

    const now =
        new Date()
            .toLocaleTimeString(
                "en-GB"
            );

    const color =
        type === "DENY"
            ? "red"
            : "green";

    const item =
        document.createElement(
            "p"
        );

    item.innerHTML = `
        <span class="time">
            [${now}]
        </span>

        <span class="${color}">
            ${type}
        </span>

        ${escapeHtml(message)}
    `;

    feed.prepend(item);
}


/* ---------------------------
   HELPERS
---------------------------- */

function escapeHtml(value) {

    return String(value)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );
}


/* ---------------------------
   DASHBOARD
---------------------------- */

async function showDashboard() {

    document
        .getElementById(
            "login-screen"
        )
        .classList
        .add("hidden");

    document
        .getElementById(
            "dashboard"
        )
        .classList
        .remove("hidden");

    await loadCurrentUser();

    await loadUsers();
}


/* ---------------------------
   EVENTS
---------------------------- */

document
    .getElementById(
        "login-form"
    )
    .addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const error =
                document.getElementById(
                    "login-error"
                );

            error.textContent = "";

            try {

                await login(
                    document.getElementById(
                        "email"
                    ).value,

                    document.getElementById(
                        "password"
                    ).value
                );

                await showDashboard();

            } catch (e) {

                error.textContent =
                    `ACCESS DENIED // ${e.message}`;
            }
        }
    );


document
    .getElementById(
        "logout-btn"
    )
    .addEventListener(
        "click",
        () => {

            localStorage.removeItem(
                "rbac_token"
            );

            token = null;

            location.reload();
        }
    );


document
    .getElementById(
        "refresh-users"
    )
    .addEventListener(
        "click",
        loadUsers
    );


if (token) {

    showDashboard()
        .catch(() => {

            localStorage.removeItem(
                "rbac_token"
            );

            token = null;

            location.reload();
        });
}



/* ---------------------------
   CYBER MATRIX
---------------------------- */
