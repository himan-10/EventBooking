import { Form, Formik } from "formik";
import AuthNotice from "./AuthNotice";
import { CredentialFields } from "./AuthFormFields";
import SocialAuthButtons from "./SocialAuthButtons";
import { validateSignIn } from "../validations/auth.validation";
import type {
  SignInFormValues,
} from "../types/auth.types";
import { VALIDATION_MESSAGES } from "@/shared/validation/validationMessages";
import styles from "../AuthScreen.module.scss";

type SignInFormProps = {
  onSubmit: (values: SignInFormValues) => Promise<void>;
  onProviderClick: (provider: "Google" | "GitHub") => void;
  onFormChange: () => void;
  onForgotPassword: () => void;
};

const initialValues: SignInFormValues = { email: "", password: "" };

export default function SignInForm({
  onSubmit,
  onProviderClick,
  onFormChange,
  onForgotPassword,
}: SignInFormProps) {
  return (
    <Formik<SignInFormValues>
      initialValues={initialValues}
      validate={validateSignIn}
      onSubmit={onSubmit}
    >
      {({ isValid, submitCount }) => (
        <>
          <Form
            className={styles.form}
            noValidate
            onChange={onFormChange}
            onSubmitCapture={onFormChange}
          >
            {submitCount > 0 && !isValid && (
              <AuthNotice
                notice={{
                  kind: "error",
                  message: VALIDATION_MESSAGES.invalidForm,
                }}
              />
            )}
            <CredentialFields onForgotPassword={onForgotPassword} />
            <button className={styles.submitButton} type="submit">
              Sign In to Eventra
            </button>
          </Form>

          <SocialAuthButtons onProviderClick={onProviderClick} />
        </>
      )}
    </Formik>
  );
}
