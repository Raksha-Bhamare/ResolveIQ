import "./style.css";

import { mockIssues, mockUsers } from "./data/mockData";
import { IssueService } from "./services/IssueService";
import { UserService } from "./services/UserService";
import { StorageService } from "./utils/storage";

import type {
  Issue,
  IssueStatus,
  IssuePriority,
  IssueCategory,
} from "./types/issue.types";

const issueService = new IssueService();
const userService = new UserService();

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Application root element not found.");
}

// DATA INITIALIZATION

const savedUsers = StorageService.get("users", mockUsers);

savedUsers.forEach((user) => {
  userService.create(
    {
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      department: user.department,
      avatar: user.avatar,
    },
    user.id,
    new Date(String(user.joinedAt))
  );
});

const savedIssues = StorageService.get("issues", mockIssues);

savedIssues.forEach((issue) => {
  issueService.create({
    title: issue.title,
    description: issue.description,
    status: issue.status,
    priority: issue.priority,
    category: issue.category,
    reportedBy: issue.reportedBy,
    assignedTo: issue.assignedTo,
    dueDate: issue.dueDate
      ? new Date(String(issue.dueDate))
      : null,
    createdAt: new Date(String(issue.createdAt)),
    updatedAt: new Date(String(issue.updatedAt)),
  });
});

function saveData(): void {
  StorageService.save("issues", issueService.getAll());
  StorageService.save("users", userService.getAll());
}

saveData();

const currentUser = userService.getAll()[0];

if (!currentUser) {
  throw new Error("No current user is available.");
}

// HELPERS

type Page =
  | "overview"
  | "issues"
  | "tasks"
  | "reports"
  | "team"
  | "settings";

let currentPage: Page = "overview";
let searchTerm = "";
let statusFilter = "all";
let priorityFilter = "all";

function getIssues(): Issue[] {
  return issueService.getAll();
}

function getUsers() {
  return userService.getAll();
}

function getAssignee(userId: string | null): string {
  return getUsers().find((user) => user.id === userId)?.name
    ?? "Unassigned";
}

function escapeHTML(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character] ?? character;
  });
}

function getStats() {
  const issues = getIssues();

  return {
    total: issues.length,
    open: issues.filter((issue) => issue.status === "open").length,
    inProgress: issues.filter(
      (issue) => issue.status === "in-progress"
    ).length,
    resolved: issues.filter(
      (issue) => issue.status === "resolved"
    ).length,
    closed: issues.filter(
      (issue) => issue.status === "closed"
    ).length,
    critical: issues.filter(
      (issue) => issue.priority === "critical"
    ).length,
    overdue: issues.filter((issue) =>
      issue.dueDate !== null &&
      new Date(issue.dueDate) < new Date() &&
      issue.status !== "resolved" &&
      issue.status !== "closed"
    ).length,
  };
}

function priorityBadge(priority: IssuePriority): string {
  return `<span class="priority priority-${priority}">${priority}</span>`;
}

function statusBadge(status: IssueStatus): string {
  return `<span class="status status-${status}">${status.replace("-", " ")}</span>`;
}

function pageTitle(page: Page): string {
  const titles: Record<Page, string> = {
    overview: "Dashboard",
    issues: "All Issues",
    tasks: "My Tasks",
    reports: "Reports",
    team: "Team Members",
    settings: "Settings",
  };

  return titles[page];
}
function renderSidebar(): string {
  const navigation: { id: Page; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "◫" },
    { id: "issues", label: "All Issues", icon: "▤" },
    { id: "tasks", label: "My Tasks", icon: "✓" },
    { id: "reports", label: "Reports", icon: "▥" },
    { id: "team", label: "Team Members", icon: "♙" },
    { id: "settings", label: "Settings", icon: "⚙" },
  ];

  return `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">R</div>
        <div>
          <h2>ResolveIQ</h2>
          <span>ISSUE MANAGEMENT</span>
        </div>
      </div>

      <div class="workspace-label">WORKSPACE</div>

      <nav class="sidebar-nav">
        ${navigation.map((item) => `
          <button
            class="nav-item ${currentPage === item.id ? "active" : ""}"
            data-page="${item.id}"
          >
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
          </button>
        `).join("")}
      </nav>

      <div class="sidebar-bottom">
        <div class="user-profile">
          <div class="avatar">${escapeHTML(currentUser.initials)}</div>
          <div class="user-info">
            <strong>${escapeHTML(currentUser.name)}</strong>
            <span>${escapeHTML(currentUser.role)}</span>
          </div>
          <span class="profile-menu">•••</span>
        </div>
      </div>
    </aside>
  `;
}

function renderHeader(): string {
  return `
    <header class="topbar">
      <div class="breadcrumb">
        <span>Workspace</span>
        <span class="breadcrumb-separator">/</span>
        <strong>${pageTitle(currentPage)}</strong>
      </div>

      <div class="topbar-actions">
        <div class="system-status">
          <span class="online-dot"></span>
          All systems operational
        </div>

        <button class="icon-button" title="Notifications">
          ♧
        </button>

        <div class="avatar header-avatar">
          ${escapeHTML(currentUser.initials)}
        </div>
      </div>
    </header>
  `;
}

function renderStatCard(
  label: string,
  value: number,
  description: string,
  icon: string,
  color: string
): string {
  return `
    <article class="stat-card">
      <div class="stat-card-top">
        <span class="stat-label">${label}</span>
        <span class="stat-icon ${color}">${icon}</span>
      </div>
      <div class="stat-value">${value}</div>
      <div class="stat-description">${description}</div>
    </article>
  `;
}

function renderOverview(): string {
  const stats = getStats();
  const recentIssues = [...getIssues()]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">WORKSPACE OVERVIEW</p>
          <h1>Good day, ${escapeHTML(currentUser.name.split(" ")[0])} 👋</h1>
          <p class="page-subtitle">
            Here's what's happening across your issue management workspace.
          </p>
        </div>

        <button class="primary-button" id="open-create-issue">
          + Create New Issue
        </button>
      </div>

      <div class="stats-grid">
        ${renderStatCard(
          "Total Issues",
          stats.total,
          "Across all categories",
          "▤",
          "purple"
        )}

        ${renderStatCard(
          "Open Issues",
          stats.open,
          "Waiting for attention",
          "◷",
          "orange"
        )}

        ${renderStatCard(
          "In Progress",
          stats.inProgress,
          "Currently being handled",
          "↗",
          "blue"
        )}

        ${renderStatCard(
          "Resolved",
          stats.resolved,
          "Successfully completed",
          "✓",
          "green"
        )}
      </div>

      <div class="dashboard-grid">
        <section class="panel recent-panel">
          <div class="panel-heading">
            <div>
              <h2>Recent Issues</h2>
              <p>Latest activity in your workspace</p>
            </div>
            <button class="text-button" data-page="issues">
              View all →
            </button>
          </div>

          ${renderIssueTable(recentIssues, false)}
        </section>

        <section class="panel overview-side-panel">
          <div class="panel-heading">
            <div>
              <h2>Issue Summary</h2>
              <p>Current workload breakdown</p>
            </div>
          </div>

          <div class="summary-list">
            <div class="summary-item">
              <span class="summary-dot open-dot"></span>
              <span>Open</span>
              <strong>${stats.open}</strong>
            </div>

            <div class="summary-item">
              <span class="summary-dot progress-dot"></span>
              <span>In Progress</span>
              <strong>${stats.inProgress}</strong>
            </div>

            <div class="summary-item">
              <span class="summary-dot resolved-dot"></span>
              <span>Resolved</span>
              <strong>${stats.resolved}</strong>
            </div>

            <div class="summary-item">
              <span class="summary-dot closed-dot"></span>
              <span>Closed</span>
              <strong>${stats.closed}</strong>
            </div>
          </div>

          <div class="summary-footer">
            <span>Critical priority issues</span>
            <strong>${stats.critical}</strong>
          </div>

          <div class="summary-footer">
            <span>Overdue issues</span>
            <strong class="overdue-value">${stats.overdue}</strong>
          </div>
        </section>
      </div>
    </section>
  `;
}
function renderIssueTable(
  issues: Issue[],
  showActions = true
): string {
  if (issues.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-icon">▤</div>
        <h3>No issues found</h3>
        <p>Try changing your filters or create a new issue.</p>
      </div>
    `;
  }

  return `
    <div class="table-wrapper">
      <table class="issues-table">
        <thead>
          <tr>
            <th>ISSUE</th>
            <th>PRIORITY</th>
            <th>STATUS</th>
            <th>ASSIGNED TO</th>
            <th>CREATED</th>
            ${showActions ? "<th>ACTIONS</th>" : ""}
          </tr>
        </thead>

        <tbody>
          ${issues.map((issue) => `
            <tr>
              <td>
                <div class="issue-title-cell">
                  <strong>${escapeHTML(issue.title)}</strong>
                  <span>${escapeHTML(issue.category)} · ${escapeHTML(issue.id.slice(0, 8))}</span>
                </div>
              </td>

              <td>${priorityBadge(issue.priority)}</td>
              <td>${statusBadge(issue.status)}</td>
              <td>${escapeHTML(getAssignee(issue.assignedTo))}</td>

              <td>
                ${new Date(issue.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </td>

              ${showActions ? `
                <td>
                  <div class="table-actions">
                    <button
                      class="small-action"
                      data-action="next-status"
                      data-id="${escapeHTML(issue.id)}"
                      title="Move to next status"
                    >↗</button>

                    <button
                      class="small-action delete-action"
                      data-action="delete"
                      data-id="${escapeHTML(issue.id)}"
                      title="Delete issue"
                    >×</button>
                  </div>
                </td>
              ` : ""}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function getFilteredIssues(): Issue[] {
  return getIssues().filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || issue.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" || issue.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });
}

function renderIssuesPage(): string {
  const issues = getFilteredIssues();

  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">ISSUE MANAGEMENT</p>
          <h1>All Issues</h1>
          <p class="page-subtitle">
            Track, manage and resolve issues across your organization.
          </p>
        </div>

        <button class="primary-button" id="open-create-issue">
          + Create New Issue
        </button>
      </div>

      <section class="panel">
        <div class="filter-toolbar">
          <div class="search-box">
            <span>⌕</span>
            <input
              id="issue-search"
              type="search"
              placeholder="Search issues..."
              value="${escapeHTML(searchTerm)}"
            />
          </div>

          <select id="status-filter" class="filter-select">
            <option value="all" ${statusFilter === "all" ? "selected" : ""}>All statuses</option>
            <option value="open" ${statusFilter === "open" ? "selected" : ""}>Open</option>
            <option value="in-progress" ${statusFilter === "in-progress" ? "selected" : ""}>In Progress</option>
            <option value="resolved" ${statusFilter === "resolved" ? "selected" : ""}>Resolved</option>
            <option value="closed" ${statusFilter === "closed" ? "selected" : ""}>Closed</option>
          </select>

          <select id="priority-filter" class="filter-select">
            <option value="all" ${priorityFilter === "all" ? "selected" : ""}>All priorities</option>
            <option value="critical" ${priorityFilter === "critical" ? "selected" : ""}>Critical</option>
            <option value="high" ${priorityFilter === "high" ? "selected" : ""}>High</option>
            <option value="medium" ${priorityFilter === "medium" ? "selected" : ""}>Medium</option>
            <option value="low" ${priorityFilter === "low" ? "selected" : ""}>Low</option>
          </select>
        </div>

        <div class="issues-count">
          Showing <strong>${issues.length}</strong> of <strong>${getIssues().length}</strong> issues
        </div>

        ${renderIssueTable(issues)}
      </section>
    </section>
  `;
}

function renderTasksPage(): string {
  const tasks = getIssues().filter(
    (issue) =>
      issue.assignedTo === currentUser.id &&
      issue.status !== "resolved" &&
      issue.status !== "closed"
  );

  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">PERSONAL WORKSPACE</p>
          <h1>My Tasks</h1>
          <p class="page-subtitle">
            Issues currently assigned to ${escapeHTML(currentUser.name)}.
          </p>
        </div>
      </div>

      <div class="stats-grid">
        ${renderStatCard(
          "My Active Tasks",
          tasks.length,
          "Assigned to you",
          "▤",
          "purple"
        )}

        ${renderStatCard(
          "High Priority",
          tasks.filter((issue) =>
            issue.priority === "high" || issue.priority === "critical"
          ).length,
          "Needs extra attention",
          "!",
          "orange"
        )}
      </div>

      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>Assigned to Me</h2>
            <p>Your open and in-progress tasks</p>
          </div>
        </div>

        ${renderIssueTable(tasks)}
      </section>
    </section>
  `;
}
function renderReportsPage(): string {
  const stats = getStats();
  const total = Math.max(stats.total, 1);

  const breakdown = [
    { label: "Open", value: stats.open, color: "orange" },
    { label: "In Progress", value: stats.inProgress, color: "blue" },
    { label: "Resolved", value: stats.resolved, color: "green" },
    { label: "Closed", value: stats.closed, color: "purple" },
  ];

  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">ANALYTICS & INSIGHTS</p>
          <h1>Reports</h1>
          <p class="page-subtitle">
            Understand issue trends and team performance.
          </p>
        </div>

        <button class="secondary-button" id="export-report">
          ↓ Export CSV
        </button>
      </div>

      <div class="stats-grid">
        ${renderStatCard("Total Issues", stats.total, "All reported issues", "▤", "purple")}
        ${renderStatCard("Critical Issues", stats.critical, "Highest priority", "!", "orange")}
        ${renderStatCard("Resolved", stats.resolved, "Completed issues", "✓", "green")}
        ${renderStatCard("Overdue", stats.overdue, "Past due date", "◷", "blue")}
      </div>

      <section class="panel report-panel">
        <div class="panel-heading">
          <div>
            <h2>Issue Status Distribution</h2>
            <p>Breakdown of all reported incidents</p>
          </div>
        </div>

        ${breakdown.map((item) => `
          <div class="report-row">
            <div class="report-label">
              <span>${item.label}</span>
              <strong>${item.value}</strong>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill ${item.color}"
                style="width: ${(item.value / total) * 100}%"
              ></div>
            </div>
          </div>
        `).join("")}
      </section>
    </section>
  `;
}

function renderTeamPage(): string {
  const users = getUsers();

  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">ORGANIZATION</p>
          <h1>Team Members</h1>
          <p class="page-subtitle">
            Manage your incident management team.
          </p>
        </div>
      </div>

      <div class="stats-grid">
        ${renderStatCard("Total Members", users.length, "Registered members", "♙", "purple")}
        ${renderStatCard("Active", users.filter(u => u.status === "active").length, "Currently active", "✓", "green")}
        ${renderStatCard("Managers", users.filter(u => u.role === "manager").length, "Team managers", "♧", "blue")}
        ${renderStatCard("Administrators", users.filter(u => u.role === "admin").length, "System administrators", "⚙", "orange")}
      </div>

      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>Workspace Members</h2>
            <p>People with access to ResolveIQ</p>
          </div>
        </div>

        <div class="team-grid">
          ${users.map((user) => `
            <article class="team-card">
              <div class="team-card-top">
                <div class="team-avatar">
                  ${escapeHTML(user.initials)}
                </div>
                <span class="member-status ${user.status}">
                  ${escapeHTML(user.status)}
                </span>
              </div>

              <h3>${escapeHTML(user.name)}</h3>
              <p>${escapeHTML(user.email)}</p>

              <div class="team-card-footer">
                <span>${escapeHTML(user.department)}</span>
                <strong>${escapeHTML(user.role)}</strong>
              </div>
            </article>
          `).join("")}
        </div>
      </section>
    </section>
  `;
}

function renderSettingsPage(): string {
  return `
    <section class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">PREFERENCES</p>
          <h1>Settings</h1>
          <p class="page-subtitle">
            Workspace information and application preferences.
          </p>
        </div>
      </div>

      <section class="panel settings-panel">
        <h2>Workspace Information</h2>
        <p>Application configuration</p>

        <div class="settings-item">
          <span>Workspace Name</span>
          <strong>ResolveIQ</strong>
        </div>

        <div class="settings-item">
          <span>Application</span>
          <strong>Incident Management</strong>
        </div>

        <div class="settings-item">
          <span>Current User</span>
          <strong>${escapeHTML(currentUser.name)}</strong>
        </div>

        <div class="settings-item">
          <span>Storage</span>
          <strong>Browser LocalStorage</strong>
        </div>

        <div class="settings-item">
          <span>Version</span>
          <strong>1.0.0</strong>
        </div>

        <div class="settings-actions">
          <button class="secondary-button" id="clear-search">
            Reset Filters
          </button>
          <button class="danger-button" id="clear-data">
            Clear Application Data
          </button>
        </div>
      </section>
    </section>
  `;
}
function renderApp(): void {
  if (!app) return;

  let pageContent = "";

  switch (currentPage) {
    case "overview":
      pageContent = renderOverview();
      break;

    case "issues":
      pageContent = renderIssuesPage();
      break;

    case "tasks":
      pageContent = renderTasksPage();
      break;

    case "reports":
      pageContent = renderReportsPage();
      break;

    case "team":
      pageContent = renderTeamPage();
      break;

    case "settings":
      pageContent = renderSettingsPage();
      break;
  }

  app.innerHTML = `
    <div class="app-layout">
      ${renderSidebar()}
      <main class="main-area">
        ${renderHeader()}
        ${pageContent}
      </main>
    </div>
  `;
}

function openCreateIssueModal(): void {
  const modal = document.createElement("div");

  modal.className = "modal-overlay";

  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div>
          <h2>Create New Issue</h2>
          <p>Add a new issue to your workspace.</p>
        </div>

        <button type="button" class="modal-close" id="close-issue-modal">
          ×
        </button>
      </div>

      <form id="create-issue-form">

        <label>Issue Title</label>
        <input name="title" type="text" required placeholder="Enter issue title">

        <label>Description</label>
        <textarea name="description" required placeholder="Describe the issue"></textarea>

        <label>Priority</label>
        <select name="priority">
          <option value="low">Low</option>
          <option value="medium" selected>Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        <label>Category</label>
        <select name="category">
          <option value="technical">Technical</option>
          <option value="security">Security</option>
          <option value="performance">Performance</option>
          <option value="billing">Billing</option>
          <option value="general">General</option>
        </select>

        <label>Assign To</label>
        <select name="assignedTo">
          <option value="">Unassigned</option>
          ${getUsers().map(user => `
            <option value="${escapeHTML(user.id)}">
              ${escapeHTML(user.name)}
            </option>
          `).join("")}
        </select>

        <label>Due Date</label>
        <input name="dueDate" type="date">

        <div class="modal-actions">
          <button type="button" id="cancel-issue">Cancel</button>
          <button type="submit" class="primary-button">
            Create Issue
          </button>
        </div>

      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();

  modal.querySelector("#close-issue-modal")
    ?.addEventListener("click", closeModal);

  modal.querySelector("#cancel-issue")
    ?.addEventListener("click", closeModal);

  modal.querySelector("#create-issue-form")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();

      const form = event.currentTarget as HTMLFormElement;
      const formData = new FormData(form);

      try {
        issueService.create({
          title: String(formData.get("title") ?? "").trim(),
          description: String(formData.get("description") ?? "").trim(),
          status: "open",
          priority: formData.get("priority") as IssuePriority,
          category: formData.get("category") as IssueCategory,
          reportedBy: currentUser.id,
          assignedTo: String(formData.get("assignedTo") ?? "") || null,
          dueDate: formData.get("dueDate")
            ? new Date(String(formData.get("dueDate")))
            : null,
        });

        saveData();
        closeModal();
        renderApp();

      } catch (error) {
        alert(error instanceof Error ? error.message : "Unable to create issue.");
      }
    });
}
// NAVIGATION AND EVENT HANDLING

app.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLElement)) return;

  // Navigation
  const pageButton = target.closest<HTMLElement>("[data-page]");

  if (pageButton) {
    const page = pageButton.dataset.page as Page;
    currentPage = page;
    renderApp();
    return;
  }
  // Open Create Issue Modal
const createButton = target.closest<HTMLElement>(
  "#open-create-issue"
);

if (createButton) {
  openCreateIssueModal();
  return;
}

  // Delete Issue
  const deleteButton = target.closest<HTMLElement>(
    '[data-action="delete"]'
  );

  if (deleteButton) {
    const issueId = deleteButton.dataset.id;

    if (!issueId) return;

    const confirmed = confirm(
      "Are you sure you want to delete this issue?"
    );

    if (!confirmed) return;

    const deleted = issueService.delete(issueId);

    if (deleted) {
      saveData();
      renderApp();
    }

    return;
  }
});

// INITIAL APPLICATION RENDER

renderApp();
