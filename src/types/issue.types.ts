export type IssueStatus =
  | "open"
  | "in-progress"
  | "resolved"
  | "closed";

export type IssuePriority =
  | "low"
  | "medium"
  | "high"
  | "critical";

export type IssueCategory =
  | "technical"
  | "security"
  | "performance"
  | "billing"
  | "general";

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  category: IssueCategory;
  reportedBy: string;
  assignedTo: string | null;
  createdAt: Date;
  updatedAt: Date;
  dueDate: Date | null;
}

export interface IssueComment {
  id: string;
  issueId: string;
  authorId: string;
  message: string;
  createdAt: Date;
}

export interface IssueActivity {
  id: string;
  issueId: string;
  action: string;
  performedBy: string;
  timestamp: Date;
}

export type CreateIssueInput = Omit<
  Issue,
  "id" | "createdAt" | "updatedAt"
> & Partial<Pick<Issue, "createdAt" | "updatedAt">>;

export type UpdateIssueInput = Partial<
  Pick<Issue, "title" | "description" | "status" | "priority" | "category" | "assignedTo" | "dueDate">
>;