type AdminErrorAlertProps = {
  message: string | null;
};

export function AdminErrorAlert({ message }: AdminErrorAlertProps) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-6 rounded-lg bg-error-container px-3 py-2 text-body-md text-on-error-container"
    >
      {message}
    </p>
  );
}
