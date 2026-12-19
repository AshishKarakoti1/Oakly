import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { AuthContext } from "../hooks/useAuth";
import { initialAuth, authReducer } from "../reducers/authReducer";
import * as api from "../services/api/auth";
import { ApiError, isCanceled } from "../services/api/client";

export default function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialAuth);
  const active = useRef(null);

  const run = useCallback(async (operation, task) => {
    // Never overlap account writes, especially login and logout.
    if (active.current) throw new ApiError("An account request is in progress.", "AUTH_BUSY");
    const controller = new AbortController();
    active.current = controller;
    dispatch({ type: "start", operation });
    try {
      const result = await task(controller.signal);
      controller.signal.throwIfAborted();
      if (operation === "register") dispatch({ type: "registered" });
      else dispatch({ type: "confirmed", user: operation === "logout" ? null : result });
      return result;
    } catch (error) {
      if (!controller.signal.aborted && !isCanceled(error)) {
        dispatch({ type: "failed", operation, error });
      }
      throw error;
    } finally {
      if (active.current === controller) active.current = null;
    }
  }, []);

  const actions = useMemo(() => ({
    restore: () => run("restore", api.getCurrentUser),
    login: (fields) => run("login", (signal) => api.login(fields, signal)),
    register: (fields) => run("register", (signal) => api.register(fields, signal)),
    updateProfile: (fields) => run("profile", (signal) => api.updateProfile(fields, signal)),
    logout: () => run("logout", api.logout),
  }), [run]);

  useEffect(() => {
    // The reducer exposes restoration failures to the retry UI.
    actions.restore().catch(() => {});
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [actions]);

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
