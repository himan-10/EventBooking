export const VALIDATION_MESSAGES = {
  required: (field: string) => `${field} is required.`,
  invalidEmail: "Enter a valid email address.",
  fullNameMinLength: "Enter your full name.",
  passwordMinLength: (minLength: number) =>
    `Password must contain at least ${minLength} characters.`,
  invalidForm: "Please correct the highlighted fields and try again.",
} as const;
