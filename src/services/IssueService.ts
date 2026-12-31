import { IssueModel } from "../models/Issue";

import type {
  CreateIssueInput,
  UpdateIssueInput,
  IssueStatus,
  IssuePriority,
  IssueCategory,
} from "../types/issue.types";

// Reusable generic service
class BaseService<T extends { id: string }> {
  protected records: T[] = [];

  getAll(): T[] {
    return [...this.records];
  }

  getById(id: string): T | undefined {
    return this.records.find((record) => record.id === id);
  }

  protected addRecord(record: T): T {
    this.records.push(record);
    return record;
  }

  protected removeRecord(id: string): boolean {
    const index = this.records.findIndex(
      (record) => record.id === id
    );

    if (index === -1) {
      return false;
    }

    this.records.splice(index, 1);
    return true;
  }
}

// Issue-specific service
export class IssueService extends BaseService<IssueModel> {
  create(data: CreateIssueInput): IssueModel {
    if (!data.title.trim()) {
      throw new Error("Issue title is required.");
    }

    if (!data.description.trim()) {
      throw new Error("Issue description is required.");
    }

    const issue = new IssueModel(data);

    return this.addRecord(issue);
  }

  update(
    id: string,
    data: UpdateIssueInput
  ): IssueModel {
    const issue = this.findOrThrow(id);

    issue.update(data);

    return issue;
  }

  assign(id: string, userId: string): IssueModel {
    const issue = this.findOrThrow(id);

    issue.assignTo(userId);

    return issue;
  }

  changeStatus(
    id: string,
    status: IssueStatus
  ): IssueModel {
    const issue = this.findOrThrow(id);

    issue.changeStatus(status);

    return issue;
  }

  delete(id: string): boolean {
    return this.removeRecord(id);
  }

  getByStatus(status: IssueStatus): IssueModel[] {
    return this.records.filter(
      (issue) => issue.status === status
    );
  }

  getByPriority(priority: IssuePriority): IssueModel[] {
    return this.records.filter(
      (issue) => issue.priority === priority
    );
  }

  getByCategory(category: IssueCategory): IssueModel[] {
    return this.records.filter(
      (issue) => issue.category === category
    );
  }

  getByAssignee(userId: string): IssueModel[] {
    return this.records.filter(
      (issue) => issue.assignedTo === userId
    );
  }

  search(query: string): IssueModel[] {
    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) {
      return this.getAll();
    }

    return this.records.filter((issue) =>
      [
        issue.id,
        issue.title,
        issue.description,
        issue.category,
        issue.priority,
        issue.status,
      ].some((value) =>
        value.toLowerCase().includes(searchTerm)
      )
    );
  }

  getOverdue(): IssueModel[] {
    return this.records.filter((issue) =>
      issue.isOverdue()
    );
  }

  getStatistics() {
    const total = this.records.length;

    const open = this.getByStatus("open").length;
    const inProgress = this.getByStatus("in-progress").length;
    const resolved = this.getByStatus("resolved").length;
    const closed = this.getByStatus("closed").length;
    const overdue = this.getOverdue().length;

    return {
      total,
      open,
      inProgress,
      resolved,
      closed,
      overdue,
      resolutionRate:
        total === 0
          ? 0
          : Math.round((resolved / total) * 100),
    };
  }

  private findOrThrow(id: string): IssueModel {
    const issue = this.getById(id);

    if (!issue) {
      throw new Error(
        `Issue with ID "${id}" was not found.`
      );
    }

    return issue;
  }
}