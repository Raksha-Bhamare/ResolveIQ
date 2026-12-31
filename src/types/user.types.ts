export type UserRole =
  | "admin"
  | "manager"
  | "employee";

export type UserStatus =
  | "active"
  | "inactive"
  | "suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  department: string;
  avatar?: string;
  joinedAt: Date;
}

export interface UserPermissions {
  canCreateIssue: boolean;
  canAssignIssue: boolean;
  canUpdateIssue: boolean;
  canDeleteIssue: boolean;
  canViewReports: boolean;
}

export type CreateUserInput = Omit<
  User,
  "id" | "joinedAt"
>;