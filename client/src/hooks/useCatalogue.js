import { createContext, useContext, useEffect, useState } from "react";
import { fetchCategories, fetchListing, fetchProduct, fetchRelatedProducts, listingParams } from "../services/api/catalogue";
import { isCanceled } from "../services/api/client";

export const CategoriesContext = createContext(null);

export function useCategories() {
  return useContext(CategoriesContext);
}

// Only show a response for the current request. A retry gets its own identity.
export function useRequest(load, key, delay = 0) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const data = await load(key, signal);
        if (!signal.aborted) setResult({ key, attempt, data });
      } catch (error) {
        if (!signal.aborted && !isCanceled(error)) setResult({ key, attempt, error });
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load, key, attempt, delay]);

  const current = result?.key === key && result?.attempt === attempt ? result : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: key !== null && !current,
    retry: () => setAttempt((n) => n + 1),
  };
}

function loadCategories(_, signal) {
  return fetchCategories(signal);
}

export function useCategoryRequest() {
  return useRequest(loadCategories, "categories");
}

// A null options object disables fetching (for example, an empty search box).
export function useListing(options, delay = 0) {
  const key = options ? listingParams(options).toString() : null;
  return useRequest(fetchListing, key, delay);
}

export function useProduct(slug) {
  return useRequest(fetchProduct, slug);
}

export function useRelatedProducts(slug) {
  return useRequest(fetchRelatedProducts, slug);
}
