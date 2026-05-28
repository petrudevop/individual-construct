// This client module is no longer used for database access.
// Auth is now handled via local JWT tokens stored in localStorage.
// This file is kept as a stub to prevent import errors during migration cleanup.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabase = new Proxy({} as any, {
  get(_target, prop) {
    if (prop === "auth") {
      return {
        getSession: async () => ({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        signInWithPassword: async () => ({ error: { message: "Use local auth" } }),
        signUp: async () => ({ error: { message: "Use local auth" } }),
        signOut: async () => {},
      };
    }
    console.warn(`[stub] supabase.${String(prop)} called — this should be migrated to local DB`);
    return () => ({ data: null, error: null });
  },
});
