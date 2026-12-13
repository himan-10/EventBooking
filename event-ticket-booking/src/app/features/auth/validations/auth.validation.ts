import { VALIDATION_MESSAGES } from "@/shared/validation/validationMessages";
import type {
  AuthFormErrors,
  RegisterFormValues,
  SignInFormValues,
} from "../types/auth.types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string, errors: AuthFormErrors) {
  const normalizedEmail = email.trim();

  if (!normalizedEmail) {
    errors.email = VALIDATION_MESSAGES.required("Email address");
  } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
    errors.email = VALIDATION_MESSAGES.invalidEmail;
  }
}

function validatePassword(password: string, errors: AuthFormErrors) {
  if (!password) {
    errors.password = VALIDATION_MESSAGES.required("Password");
  } else if (password.length < 8) {
    errors.password = VALIDATION_MESSAGES.passwordMinLength(8);
  }
}

export function validateSignIn(values: SignInFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};

  validateEmail(values.email, errors);
  validatePassword(values.password, errors);

  return errors;
}

export function validateRegister(values: RegisterFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const name = values.name.trim();

  if (!name) {
    errors.name = VALIDATION_MESSAGES.required("Full name");
  } else if (name.length < 2) {
    errors.name = VALIDATION_MESSAGES.fullNameMinLength;
  }

  validateEmail(values.email, errors);
  validatePassword(values.password, errors);

  return errors;
}
