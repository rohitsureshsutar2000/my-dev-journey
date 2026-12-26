
function InputField({
  id,
  label,
  name,
  type = "text",
  value,
  error,
  status,
  onChange,
  onBlur,
  autoComplete,
  maxLength,
  placeholder,
  children,
  containerClass = "mb-3",
}) {
  const renderMessage = () => {
    // Display only one message at a time.
    if (error) {
      return <small className="text-danger">{error}</small>;
    }

    if (!status) return null;

    switch (status.state) {
      case "checking":
        return (
          <small className="text-primary">
            Checking availability…
          </small>
        );

      case "available":
        return (
          <small className="text-success">
            ✓ {status.message}
          </small>
        );

      case "taken":
      case "error":
        return (
          <small className="text-danger">
            {status.message}
          </small>
        );

      default:
        return null;
    }
  };

  return (
    <div className={containerClass}>
      <label htmlFor={id} className="form-label">
        {label}
      </label>

      <div className={children ? "input-group" : ""}>
        <input
          id={id}
          name={name}
          type={type}
          className={`form-control ${error ? "is-invalid" : ""}`}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
        />

        {children}
      </div>

      <div className="availability-line" aria-live="polite">
        {renderMessage()}
      </div>
    </div>
  );
}

export default function SignupView({
  values,
  errors,
  statuses,
  loading,
  showPassword,
  onChange,
  onBlur,
  onSubmit,
  onTogglePassword,
  canSubmit,
}) {
  return (
    <main className="signup-shell container py-4">
      <div className="d-flex w-100 justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">
          <section className="signup-card card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5">

              <div className="text-center mb-4">
                <h1 className="h3 fw-bold mb-2">
                  Create your account
                </h1>
                <p className="text-secondary mb-0">
                  Get started with a few details.
                </p>
              </div>

              <form onSubmit={onSubmit} noValidate>

                {/* Username */}
                <InputField
                  id="username"
                  label="Username"
                  name="username"
                  value={values.username}
                  error={errors.username}
                  status={statuses.username}
                  onChange={onChange}
                  onBlur={onBlur}
                  autoComplete="username"
                  maxLength="50"
                  placeholder="e.g. rohit123"
                />

                {/* Email */}
                <InputField
                  id="email"
                  label="Email address"
                  name="email"
                  type="email"
                  value={values.email}
                  error={errors.email}
                  status={statuses.email}
                  onChange={onChange}
                  onBlur={onBlur}
                  autoComplete="email"
                  maxLength="255"
                  placeholder="you@example.com"
                />

                {/* Password */}
                <InputField
                  id="password"
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  error={errors.password}
                  onChange={onChange}
                  onBlur={onBlur}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                >
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={onTogglePassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </InputField>

                {/* Confirm Password */}
                <InputField
                  id="confirmPassword"
                  label="Re-enter password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={values.confirmPassword}
                  error={errors.confirmPassword}
                  onChange={onChange}
                  onBlur={onBlur}
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  containerClass="mb-4"
                />

                <button
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  type="submit"
                  disabled={loading || !canSubmit}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                      />
                      Creating account…
                    </>
                  ) : (
                    "Create account"
                  )}
                </button>

              </form>

              <p className="small text-secondary text-center mt-4 mb-0">
                Your password is securely hashed before it is stored.
              </p>

            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
