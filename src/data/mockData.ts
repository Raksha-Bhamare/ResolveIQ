import { IssueModel } from "../models/Issue";
import { UserModel } from "../models/User";

import type { CreateIssueInput } from "../types/issue.types";

export const mockUsers: UserModel[] = [
  new UserModel({
    name: "Alex Morgan",
    email: "alex@resolveiq.com",
    role: "admin",
    status: "active",
    department: "IT Operations",
    avatar: "AM",
  }),

  new UserModel({
    name: "Sarah Chen",
    email: "sarah@resolveiq.com",
    role: "manager",
    status: "active",
    department: "Engineering",
    avatar: "SC",
  }),

  new UserModel({
    name: "James Wilson",
    email: "james@resolveiq.com",
    role: "employee",
    status: "active",
    department: "Technical Support",
    avatar: "JW",
  }),

  new UserModel({
    name: "Emily Davis",
    email: "emily@resolveiq.com",
    role: "employee",
    status: "active",
    department: "Security",
    avatar: "ED",
  }),

  new UserModel({
    name: "Michael Brown",
    email: "michael@resolveiq.com",
    role: "manager",
    status: "active",
    department: "Infrastructure",
    avatar: "MB",
  }),
];

const daysAgo = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const issueInputs: CreateIssueInput[] = [
  {
    title: "Production API response time is high",
    description:
      "API response times have increased significantly, affecting customer requests.",
    status: "in-progress",
    priority: "critical",
    category: "performance",
    reportedBy: mockUsers[2].id,
    assignedTo: mockUsers[1].id,
    createdAt: daysAgo(3),
    updatedAt: new Date(),
    dueDate: daysAgo(-2),
  },
  {
    title: "Unable to reset account password",
    description:
      "Users are not receiving password reset emails after submitting the form.",
    status: "open",
    priority: "high",
    category: "technical",
    reportedBy: mockUsers[3].id,
    assignedTo: mockUsers[2].id,
    createdAt: daysAgo(2),
    updatedAt: new Date(),
    dueDate: daysAgo(-1),
  },
  {
    title: "Suspicious login attempts detected",
    description:
      "Multiple failed login attempts were detected from unfamiliar locations.",
    status: "in-progress",
    priority: "critical",
    category: "security",
    reportedBy: mockUsers[0].id,
    assignedTo: mockUsers[3].id,
    createdAt: daysAgo(5),
    updatedAt: new Date(),
    dueDate: daysAgo(-1),
  },
  {
    title: "Billing invoice calculation mismatch",
    description:
      "The monthly invoice total does not match the transaction summary.",
    status: "resolved",
    priority: "medium",
    category: "billing",
    reportedBy: mockUsers[2].id,
    assignedTo: mockUsers[1].id,
    createdAt: daysAgo(8),
    updatedAt: new Date(),
    dueDate: daysAgo(1),
  },
  {
    title: "Dashboard loading issue on mobile",
    description:
      "The analytics dashboard takes too long to load on mobile devices.",
    status: "open",
    priority: "medium",
    category: "performance",
    reportedBy: mockUsers[4].id,
    assignedTo: null,
    createdAt: daysAgo(1),
    updatedAt: new Date(),
    dueDate: daysAgo(-4),
  },
  {
    title: "User access permission error",
    description:
      "An employee cannot access the project management module.",
    status: "closed",
    priority: "low",
    category: "technical",
    reportedBy: mockUsers[3].id,
    assignedTo: mockUsers[0].id,
    createdAt: daysAgo(12),
    updatedAt: new Date(),
    dueDate: daysAgo(5),
  },
  {
    title: "Email notification delivery failure",
    description:
      "System notifications are intermittently failing to reach users.",
    status: "open",
    priority: "high",
    category: "general",
    reportedBy: mockUsers[2].id,
    assignedTo: mockUsers[4].id,
    createdAt: daysAgo(4),
    updatedAt: new Date(),
    dueDate: daysAgo(1),
  },
  {
    title: "Database connection instability",
    description:
      "The application occasionally loses its connection to the database.",
    status: "in-progress",
    priority: "high",
    category: "technical",
    reportedBy: mockUsers[1].id,
    assignedTo: mockUsers[4].id,
    createdAt: daysAgo(6),
    updatedAt: new Date(),
    dueDate: daysAgo(-1),
  },
];

export const mockIssues: IssueModel[] = issueInputs.map(
  (issue) => new IssueModel(issue)
);