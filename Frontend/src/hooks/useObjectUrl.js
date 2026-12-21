import { useEffect, useMemo } from "react";

// Create and manage a temporary preview URL for a selected file
export function useObjectUrl(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}