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
}) {
  const statusLine = (status) =>
    status.state === "checking" ? (
      <small className="text-primary">Checking availability…</small>
    ) : status.state === "available" ? (
      <small className="text-success">✓ {status.message}</small>
    ) : status.state === "taken" ? (
      <small className="text-danger">{status.message}</small>
    ) : status.state === "error" ? (
      <small className="text-danger">{status.message}</small>
    ) : null;
  return (
    <main className="signup-shell container py-5">
      <div className="d-flex w-100 justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">
          <section className="signup-card card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-4">
                <div className="brand-mark mb-3">✦</div>
                <h1 className="h3 fw-bold mb-2">Create your account</h1>
                <p className="text-secondary mb-0">
                  Get started with a few details.
                </p>
              </div>
              <form onSubmit={onSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="username" className="form-label">
                    Username
                  </label>
                  <input
                    id="username"
                    name="username"
                    className={`form-control ${errors.username ? "is-invalid" : ""}`}
                    value={values.username}
                    onChange={onChange}
                    onBlur={onBlur}
                    autoComplete="username"
                    maxLength="50"
                    placeholder="e.g. rohit123"
                    aria-describedby="username-help username-error"
                  />
                  <div id="username-error" className="invalid-feedback">
                    {errors.username}
                  </div>
                  <div id="username-help" className="availability-line">
                    {statusLine(statuses.username)}
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={`form-control ${errors.email ? "is-invalid" : ""}`}
                    value={values.email}
                    onChange={onChange}
                    onBlur={onBlur}
                    autoComplete="email"
                    maxLength="255"
                    placeholder="you@example.com"
                  />
                  <div className="invalid-feedback">{errors.email}</div>
                  <div className="availability-line">
                    {statusLine(statuses.email)}
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <div className="input-group">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className={`form-control ${errors.password ? "is-invalid" : ""}`}
                      value={values.password}
                      onChange={onChange}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                    />
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={onTogglePassword}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                    <div className="invalid-feedback">{errors.password}</div>
                  </div>
                </div>
                <div className="mb-4">
                  <label htmlFor="confirmPassword" className="form-label">
                    Re-enter password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
                    value={values.confirmPassword}
                    onChange={onChange}
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                  />
                  <div className="invalid-feedback">
                    {errors.confirmPassword}
                  </div>
                </div>
                <button
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  type="submit"
                  disabled={loading}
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
