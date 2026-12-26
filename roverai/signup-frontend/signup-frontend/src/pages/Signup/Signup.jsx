
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SignupView from "./SignupView";
import Snackbar from "../../components/Snackbar/Snackbar";
import {
  checkEmail,
  checkUsername,
  registerUser,
} from "../../actions/authActions";
import "./Signup.css";

const initialValues = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [statuses, setStatuses] = useState({
    username: { state: "idle" },
    email: { state: "idle" },
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [snackbar, setSnackbar] = useState(null);

  const requestIds = useRef({ username: 0, email: 0 });
  const navigate = useNavigate();

  // Validate individual fields
  const validate = (field) => {
    const value = values[field];

    switch (field) {
      case "username":
        if (!value.trim()) return "Username is required.";

        if (!usernamePattern.test(value.trim()))
          return "Use 3–30 letters, numbers, or underscores.";

        if (statuses.username.state === "taken")
          return "This username is already taken.";

        return "";

      case "email":
        if (!value.trim()) return "Email is required.";

        if (!emailPattern.test(value.trim()))
          return "Enter a valid email address.";

        if (statuses.email.state === "taken")
          return "This email is already registered.";

        return "";

      case "password":
        if (!value) return "Password is required.";

        if (value.length < 8)
          return "Password must contain at least 8 characters.";

        if (
          !/[A-Z]/.test(value) ||
          !/[a-z]/.test(value) ||
          !/[0-9]/.test(value)
        )
          return "Include uppercase, lowercase, and a number.";

        return "";

      case "confirmPassword":
        if (!value)
          return "Please re-enter your password.";

        if (values.password !== value)
          return "Passwords do not match.";

        return "";

      default:
        return "";
    }
  };

  // Handle input changes
  const onChange = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "password"
        ? { confirmPassword: "" }
        : {}),
    }));

    if (name === "username" || name === "email") {
      requestIds.current[name]++;

      setStatuses((current) => ({
        ...current,
        [name]: { state: "idle" },
      }));
    }
  };

  // Validate individual field on blur
  const onBlur = async (event) => {
    const field = event.target.name;

    // Password and confirm password validation
    if (field === "password" || field === "confirmPassword") {
      const error = validate(field);

      setErrors((current) => ({
        ...current,
        [field]: error,
      }));

      // Revalidate confirm password when password changes
      if (field === "password" && values.confirmPassword) {
        setErrors((current) => ({
          ...current,
          confirmPassword:
            values.password === values.confirmPassword
              ? ""
              : "Passwords do not match.",
        }));
      }

      return;
    }

    // Username and email validation
    if (field !== "username" && field !== "email") return;

    const error = validate(field);

    if (error) {
      setErrors((current) => ({
        ...current,
        [field]: error,
      }));

      setStatuses((current) => ({
        ...current,
        [field]: { state: "idle" },
      }));

      return;
    }

    setErrors((current) => ({
      ...current,
      [field]: "",
    }));

    const value = values[field].trim();
    const requestId = ++requestIds.current[field];

    setStatuses((current) => ({
      ...current,
      [field]: { state: "checking" },
    }));

    try {
      const result =
        field === "username"
          ? await checkUsername(value)
          : await checkEmail(value);

      if (requestIds.current[field] !== requestId) return;

      // API response: result.data.available
      const available = result?.data?.available === true;

      setStatuses((current) => ({
        ...current,
        [field]: {
          state: available ? "available" : "taken",
          message:
            result.message ||
            (available
              ? `${field === "username" ? "Username" : "Email"} is available.`
              : field === "username"
                ? "This username is already taken."
                : "This email is already registered."),
        },
      }));

      setErrors((current) => ({
        ...current,
        [field]: available
          ? ""
          : field === "username"
            ? "This username is already taken."
            : "This email is already registered.",
      }));
    } catch (error) {
      if (requestIds.current[field] !== requestId) return;

      setStatuses((current) => ({
        ...current,
        [field]: {
          state: "error",
          message: error.message,
        },
      }));

      setErrors((current) => ({
        ...current,
        [field]: "",
      }));
    }
  };

  // Validate all fields before submission
  const validateAll = () => {
    const nextErrors = {};

    ["username", "email", "password", "confirmPassword"].forEach(
      (field) => {
        const error = validate(field);

        if (error) {
          nextErrors[field] = error;
        }
      }
    );

    if (statuses.username.state !== "available") {
      nextErrors.username =
        statuses.username.state === "taken"
          ? "This username is already taken."
          : "Check username availability.";
    }

    if (statuses.email.state !== "available") {
      nextErrors.email =
        statuses.email.state === "taken"
          ? "This email is already registered."
          : "Check email availability.";
    }

    return nextErrors;
  };

  // Submit button eligibility
  const canSubmit =
    !loading &&
    statuses.username.state === "available" &&
    statuses.email.state === "available" &&
    !validate("username") &&
    !validate("email") &&
    !validate("password") &&
    !validate("confirmPassword");

  // Handle form submission
  const onSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const nextErrors = validateAll();

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // Existing API recheck logic
    setLoading(true);

    try {
      const [usernameResult, emailResult] = await Promise.all([
        checkUsername(values.username.trim()),
        checkEmail(values.email.trim()),
      ]);

      const usernameAvailable =
        usernameResult?.data?.available === true;

      const emailAvailable =
        emailResult?.data?.available === true;

      if (!usernameAvailable || !emailAvailable) {
        setStatuses({
          username: {
            state: usernameAvailable ? "available" : "taken",
            message: usernameResult.message,
          },
          email: {
            state: emailAvailable ? "available" : "taken",
            message: emailResult.message,
          },
        });

        setErrors({
          ...(!usernameAvailable
            ? {
                username: "This username is already taken.",
              }
            : {}),
          ...(!emailAvailable
            ? {
                email: "This email is already registered.",
              }
            : {}),
        });

        return;
      }

      setStatuses({
        username: {
          state: "available",
          message: usernameResult.message || "Username is available.",
        },
        email: {
          state: "available",
          message: emailResult.message || "Email is available.",
        },
      });

      // Existing registration API call
      const result = await registerUser({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      setSnackbar({
        type: "success",
        message: result.message || "Registration successful.",
      });

      navigate("/welcome", {
        replace: true,
        state: {
          username: result.data?.username || values.username.trim(),
          successMessage:
            result.message || "Registration successful.",
        },
      });
    } catch (error) {
      if (error.status === 409 && error.details) {
        setErrors((current) => ({
          ...current,
          ...error.details,
        }));

        setStatuses((current) => ({
          ...current,
          ...(error.details.username
            ? {
                username: {
                  state: "taken",
                  message: error.details.username,
                },
              }
            : {}),
          ...(error.details.email
            ? {
                email: {
                  state: "taken",
                  message: error.details.email,
                },
              }
            : {}),
        }));
      } else {
        setSnackbar({
          type: "error",
          message:
            error.message || "Unable to create your account.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SignupView
        values={values}
        errors={errors}
        statuses={statuses}
        loading={loading}
        canSubmit={canSubmit}
        showPassword={showPassword}
        onChange={onChange}
        onBlur={onBlur}
        onSubmit={onSubmit}
        onTogglePassword={() =>
          setShowPassword((value) => !value)
        }
      />

      <Snackbar
        snackbar={snackbar}
        onClose={() => setSnackbar(null)}
      />
    </>
  );
}
