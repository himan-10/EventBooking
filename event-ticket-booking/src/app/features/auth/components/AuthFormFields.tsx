import {
  AlertCircle,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useField } from "formik";
import { useState } from "react";
import { VALIDATION_MESSAGES } from "@/shared/validation/validationMessages";
import styles from "../AuthScreen.module.scss";

export function FullNameField() {
  const [field, meta] = useField("name");
  const error = meta.touched ? meta.error : undefined;

  return (
    <div className={styles.field}>
      <label htmlFor="full-name">Full Name</label>
      <div className={`${styles.inputShell} ${error ? styles.inputError : ""}`}>
        <UserRound aria-hidden="true" />
        <input
          {...field}
          autoComplete="name"
          id="full-name"
          placeholder="Your full name"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "name-error" : undefined}
        />
      </div>
      {error && (
        <span className={styles.fieldError} id="name-error">
          <AlertCircle aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
}

export function EmailField() {
  const [field, meta] = useField("email");
  const error = meta.touched ? meta.error : undefined;

  return (
    <div className={styles.field}>
      <label htmlFor="email-address">Email Address</label>
      <div className={`${styles.inputShell} ${error ? styles.inputError : ""}`}>
        <Mail aria-hidden="true" />
        <input
          {...field}
          autoComplete="email"
          id="email-address"
          placeholder="you@example.com"
          type="email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "email-error" : undefined}
        />
      </div>
      {error && (
        <span className={styles.fieldError} id="email-error">
          <AlertCircle aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
}

type PasswordFieldProps = {
  isSignUp: boolean;
  onForgotPassword?: () => void;
};

export function PasswordField({
  isSignUp,
  onForgotPassword,
}: PasswordFieldProps) {
  const [field, meta] = useField("password");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const error = meta.touched ? meta.error : undefined;

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor="password">Password</label>
        {onForgotPassword && (
          <button
            className={styles.textButton}
            type="button"
            onClick={onForgotPassword}
          >
            Forgot password?
          </button>
        )}
      </div>
      <div className={`${styles.inputShell} ${error ? styles.inputError : ""}`}>
        <LockKeyhole aria-hidden="true" />
        <input
          {...field}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          id="password"
          placeholder="Enter your password"
          type={passwordVisible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? "password-error" : isSignUp ? "password-help" : undefined
          }
        />
        <button
          className={styles.visibilityButton}
          type="button"
          aria-label={passwordVisible ? "Hide password" : "Show password"}
          aria-pressed={passwordVisible}
          onClick={() => setPasswordVisible((visible) => !visible)}
        >
          {passwordVisible ? (
            <EyeOff aria-hidden="true" />
          ) : (
            <Eye aria-hidden="true" />
          )}
        </button>
      </div>
      {error ? (
        <span className={styles.fieldError} id="password-error">
          <AlertCircle aria-hidden="true" />
          {error}
        </span>
      ) : (
        isSignUp && (
          <span className={styles.helperText} id="password-help">
            {VALIDATION_MESSAGES.passwordMinLength(8)}
          </span>
        )
      )}
    </div>
  );
}

type CredentialFieldsProps = {
  onForgotPassword?: () => void;
};

export function CredentialFields({
  onForgotPassword,
}: CredentialFieldsProps) {
  return (
    <>
      <EmailField />
      <PasswordField isSignUp={false} onForgotPassword={onForgotPassword} />
    </>
  );
}
