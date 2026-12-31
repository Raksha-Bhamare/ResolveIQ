import type {
  User,
  CreateUserInput,
  UserRole,
  UserStatus,
  UserPermissions,
} from "../types/user.types";

export class UserModel implements User {
  readonly id: string;
  readonly joinedAt: Date;

  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  department: string;
  avatar?: string;

  constructor(
  data: CreateUserInput,
  id?: string,
  joinedAt?: Date
) {
  this.id = id ?? crypto.randomUUID();
  this.name = data.name;
  this.email = data.email;
  this.role = data.role;
  this.status = data.status;
  this.department = data.department;
  this.avatar = data.avatar;
  this.joinedAt = joinedAt ?? new Date();
}

  updateProfile(
    name: string,
    department: string
  ): void {
    this.name = name;
    this.department = department;
  }

  changeRole(role: UserRole): void {
    this.role = role;
  }

  changeStatus(status: UserStatus): void {
    this.status = status;
  }

  get initials(): string {
    return this.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  get permissions(): UserPermissions {
    return {
      canCreateIssue: this.status === "active",
      canAssignIssue:
        this.status === "active" &&
        (this.role === "admin" ||
          this.role === "manager"),
      canUpdateIssue: this.status === "active",
      canDeleteIssue:
        this.status === "active" &&
        this.role === "admin",
      canViewReports:
        this.status === "active" &&
        (this.role === "admin" ||
          this.role === "manager"),
    };
  }
}