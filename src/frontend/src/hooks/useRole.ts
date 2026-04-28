import { useAuth } from "./useAuth";

// Role type for the app
type Role = "admin" | "user" | "guest";

export function useRole() {
  const { isAuthenticated } = useAuth();

  // TODO: replace with actor.getUserRole() once backend exposes role endpoint
  // For now, all authenticated users are "user" role
  const role: Role = isAuthenticated ? "user" : "guest";

  return {
    role,
    isAdmin: false, // will be `role === "admin"` once backend provides role
    isUser: isAuthenticated,
    isGuest: !isAuthenticated,
    can: (requiredRole: Role) => {
      if (requiredRole === "guest") return true;
      if (requiredRole === "user") return isAuthenticated;
      // admin check: always false until backend provides role
      return false;
    },
  };
}
