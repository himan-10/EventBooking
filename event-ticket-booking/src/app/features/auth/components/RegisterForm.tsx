import { Form, Formik } from "formik";
import AuthNotice from "./AuthNotice";
import { EmailField, FullNameField, PasswordField } from "./AuthFormFields";
import SocialAuthButtons from "./SocialAuthButtons";
import { validateRegister } from "../validations/auth.validation";
import type {
  RegisterFormValues,
} from "../types/auth.types";
import { VALIDATION_MESSAGES } from "@/shared/validation/validationMessages";
import styles from "../AuthScreen.module.scss";

const initialValues: RegisterFormValues = {
  name: "",
  email: "",
  password: "",
};

type RegisterFormProps = {
  onSubmit: (values: RegisterFormValues) => Promise<void>;
  onProviderClick: (provider: "Google" | "GitHub") => void;
  onFormChange: () => void;
};

export default function RegisterForm({
  onSubmit,
  onProviderClick,
  onFormChange,
}: RegisterFormProps) {
  return (
    <Formik<RegisterFormValues>
      initialValues={initialValues}
      validate={validateRegister}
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
            <FullNameField />
            <EmailField />
            <PasswordField isSignUp />
            <button className={styles.submitButton} type="submit">
              Create Account
            </button>
          </Form>

          <SocialAuthButtons onProviderClick={onProviderClick} />
        </>
      )}
    </Formik>
  );
}
