import { UserModel } from "../models/User";

import type {
  CreateUserInput,
  UserRole,
  UserStatus,
} from "../types/user.types";

export class UserService {
  private users: UserModel[] = [];

  // Create a new user or restore an existing user
  create(
    data: CreateUserInput,
    id?: string,
    joinedAt?: Date
  ): UserModel {
    if (!data.name.trim()) {
      throw new Error("User name is required.");
    }

    if (!data.email.trim()) {
      throw new Error("User email is required.");
    }

    const emailExists = this.users.some(
      (user) =>
        user.email.toLowerCase() ===
        data.email.toLowerCase()
    );

    if (emailExists) {
      throw new Error("This email is already registered.");
    }

    const user = new UserModel(data, id, joinedAt);

    this.users.push(user);

    return user;
  }

  // Get all users
  getAll(): UserModel[] {
    return [...this.users];
  }

  // Find user by ID
  getById(id: string): UserModel | undefined {
    return this.users.find((user) => user.id === id);
  }

  // Find user by email
  getByEmail(email: string): UserModel | undefined {
    return this.users.find(
      (user) =>
        user.email.toLowerCase() === email.toLowerCase()
    );
  }

  // Update user profile
  updateProfile(
    id: string,
    name: string,
    department: string
  ): UserModel {
    const user = this.findOrThrow(id);

    if (!name.trim()) {
      throw new Error("User name is required.");
    }

    user.updateProfile(name, department);

    return user;
  }

  // Change user role
  changeRole(id: string, role: UserRole): UserModel {
    const user = this.findOrThrow(id);

    user.changeRole(role);

    return user;
  }

  // Change user status
  changeStatus(id: string, status: UserStatus): UserModel {
    const user = this.findOrThrow(id);

    user.changeStatus(status);

    return user;
  }

  // Delete user
  delete(id: string): boolean {
    const index = this.users.findIndex(
      (user) => user.id === id
    );

    if (index === -1) {
      return false;
    }

    this.users.splice(index, 1);

    return true;
  }

  // Search users
  search(query: string): UserModel[] {
    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) {
      return this.getAll();
    }

    return this.users.filter((user) =>
      [
        user.name,
        user.email,
        user.department,
        user.role,
        user.status,
      ].some((value) =>
        value.toLowerCase().includes(searchTerm)
      )
    );
  }

  // Get users by role
  getByRole(role: UserRole): UserModel[] {
    return this.users.filter((user) => user.role === role);
  }

  // Get users by status
  getByStatus(status: UserStatus): UserModel[] {
    return this.users.filter(
      (user) => user.status === status
    );
  }

  // Get user statistics
  getStatistics() {
    return {
      total: this.users.length,
      active: this.getByStatus("active").length,
      inactive: this.getByStatus("inactive").length,
      suspended: this.getByStatus("suspended").length,
      admins: this.getByRole("admin").length,
      managers: this.getByRole("manager").length,
      employees: this.getByRole("employee").length,
    };
  }

  // Find user or throw an error
  private findOrThrow(id: string): UserModel {
    const user = this.getById(id);

    if (!user) {
      throw new Error(
        `User with ID "${id}" was not found.`
      );
    }

    return user;
  }
}