import { useEffect, useMemo } from "react";

/* Turns a chosen File into a temporary preview URL and cleans it up afterwards. */
export function useObjectUrl(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}
