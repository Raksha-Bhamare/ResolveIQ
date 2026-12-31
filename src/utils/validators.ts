export interface ValidationResult {
  valid: boolean;
  message: string;
}

export class Validators {
  static required(
    value: string,
    fieldName: string
  ): ValidationResult {
    const valid = value.trim().length > 0;

    return {
      valid,
      message: valid
        ? ""
        : `${fieldName} is required.`,
    };
  }

  static email(value: string): ValidationResult {
    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const valid = emailPattern.test(value.trim());

    return {
      valid,
      message: valid
        ? ""
        : "Please enter a valid email address.",
    };
  }

  static minLength(
    value: string,
    minimum: number,
    fieldName: string
  ): ValidationResult {
    const valid = value.trim().length >= minimum;

    return {
      valid,
      message: valid
        ? ""
        : `${fieldName} must contain at least ${minimum} characters.`,
    };
  }

  static maxLength(
    value: string,
    maximum: number,
    fieldName: string
  ): ValidationResult {
    const valid = value.trim().length <= maximum;

    return {
      valid,
      message: valid
        ? ""
        : `${fieldName} cannot exceed ${maximum} characters.`,
    };
  }

  static strongPassword(value: string): ValidationResult {
    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    const valid = passwordPattern.test(value);

    return {
      valid,
      message: valid
        ? ""
        : "Password must have 8 characters, uppercase, lowercase, number and special character.",
    };
  }

  static validDate(value: string): ValidationResult {
    const date = new Date(value);

    const valid =
      value.trim().length > 0 &&
      !Number.isNaN(date.getTime());

    return {
      valid,
      message: valid
        ? ""
        : "Please enter a valid date.",
    };
  }

  static combine(
    ...results: ValidationResult[]
  ): ValidationResult {
    const failedResult = results.find(
      (result) => !result.valid
    );

    return failedResult ?? {
      valid: true,
      message: "",
    };
  }
}