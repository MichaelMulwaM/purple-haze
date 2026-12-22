export function getAuthErrorMessage(error) {
  const code = error?.code || "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Incorrect email or password.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";

    case "auth/user-disabled":
      return "This account has been disabled. Contact your administrator.";

    case "auth/network-request-failed":
      return "No internet connection. Check your network and try again.";

    case "permission-denied":
    case "auth/unauthorized-domain":
      return "You don't have permission to access this portal.";

    case "auth/popup-closed-by-user":
      return "Sign-in was cancelled.";

    case "auth/api-key-not-valid":
      return "Service unavailable right now. Please try again later.";

    default:
      return "Could not sign you in. Please try again.";
  }
}