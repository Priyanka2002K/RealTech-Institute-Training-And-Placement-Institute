import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/* The search text lives in the URL (?q=rahul). The navbar and the page's
   own search box both read and write it, so they always agree and the
   result survives a refresh. */
export function useAdminSearch() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";

  const setQ = useCallback(
    (value) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set("q", value);
          else next.delete("q");
          return next;
        },
        { replace: true }
      ),
    [setParams]
  );

  return [q, setQ];
}