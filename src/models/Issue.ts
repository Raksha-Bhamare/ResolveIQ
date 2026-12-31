import type {
  Issue,
  CreateIssueInput,
  UpdateIssueInput,
  IssueStatus,
} from "../types/issue.types";

export class IssueModel implements Issue {
  readonly id: string;
  readonly createdAt: Date;

  title: string;
  description: string;
  status: IssueStatus;
  priority: Issue["priority"];
  category: Issue["category"];
  reportedBy: string;
  assignedTo: string | null;
  updatedAt: Date;
  dueDate: Date | null;

  constructor(data: CreateIssueInput) {
    this.id = crypto.randomUUID();
    this.title = data.title;
    this.description = data.description;
    this.status = data.status;
    this.priority = data.priority;
    this.category = data.category;
    this.reportedBy = data.reportedBy;
    this.assignedTo = data.assignedTo;
    this.dueDate = data.dueDate;
    this.createdAt = data.createdAt ?? new Date();
    this.updatedAt = data.updatedAt ?? new Date();
  }

  update(data: UpdateIssueInput): void {
    Object.assign(this, data);
    this.updatedAt = new Date();
  }

  assignTo(userId: string): void {
    this.assignedTo = userId;
    this.updatedAt = new Date();
  }

  changeStatus(status: IssueStatus): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  isOverdue(): boolean {
    if (!this.dueDate) return false;

    return (
      this.dueDate < new Date() &&
      this.status !== "resolved" &&
      this.status !== "closed"
    );
  }

  get ageInDays(): number {
    const difference =
      Date.now() - this.createdAt.getTime();

    return Math.floor(
      difference / (1000 * 60 * 60 * 24)
    );
  }
}