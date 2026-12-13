export type AuthMode = "sign-in" | "sign-up";
export type ProviderName = "Google" | "GitHub";
export type AuthFieldName = "name" | "email" | "password";
export type AuthFormErrors = Partial<Record<AuthFieldName, string>>;

export type SignInFormValues = {
  email: string;
  password: string;
};

export type RegisterFormValues = {
  name: string;
  email: string;
  password: string;
};

export type FormNotice = {
  kind: "error" | "success" | "warning";
  message: string;
};

export type AuthFormProps<T> = {
  onSubmit: (values: T) => Promise<void>;
  onProviderClick: (provider: ProviderName) => void;
  onFormChange: () => void;
};
