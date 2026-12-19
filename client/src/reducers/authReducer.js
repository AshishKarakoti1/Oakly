export const initialAuth = { status: "checking", user: null, pending: null, error: null };

export function authReducer(state, action) {
  switch (action.type) {
    case "start":
      return { ...state, pending: action.operation, error: null };
    case "confirmed":
      return {
        status: action.user ? "authenticated" : "guest",
        user: action.user, pending: null, error: null,
      };
    case "registered":
      return { ...state, pending: null, error: null };
    case "failed": {
      const { error, operation } = action;
      if (error.status === 401 && error.code === "UNAUTHENTICATED") {
        return { status: "guest", user: null, pending: null, error };
      }
      // A failed refresh cannot establish that the visitor is a guest.
      const status = operation === "restore" ? "unavailable" : state.status;
      return { ...state, status, pending: null, error };
    }
    default:
      return state;
  }
}
