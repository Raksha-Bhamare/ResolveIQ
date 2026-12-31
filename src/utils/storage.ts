export class StorageService {
  private static readonly PREFIX = "resolveiq_";

  static save<T>(key: string, data: T): void {
    try {
      const serializedData = JSON.stringify(data);

      localStorage.setItem(
        `${this.PREFIX}${key}`,
        serializedData
      );
    } catch (error) {
      console.error("Failed to save data:", error);
      throw new Error("Unable to save data to storage.");
    }
  }

  static get<T>(key: string, fallback: T): T {
    try {
      const storedData = localStorage.getItem(
        `${this.PREFIX}${key}`
      );

      if (storedData === null) {
        return fallback;
      }

      return JSON.parse(storedData) as T;
    } catch (error) {
      console.error("Failed to retrieve data:", error);
      return fallback;
    }
  }

  static remove(key: string): void {
    localStorage.removeItem(`${this.PREFIX}${key}`);
  }

  static clearAll(): void {
    const keys = Object.keys(localStorage);

    keys
      .filter((key) => key.startsWith(this.PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  }

  static exists(key: string): boolean {
    return localStorage.getItem(
      `${this.PREFIX}${key}`
    ) !== null;
  }
}