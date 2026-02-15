import { useState, useCallback } from 'react';

/**
 * Custom hook for handling async operations with loading states
 * @param {Function} asyncFunction - The async function to execute
 * @returns {Object} - { execute, loading, error, data, reset }
 */
export const useAsync = (asyncFunction) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = useCallback(async (...params) => {
    try {
      setLoading(true);
      setError(null);
      setData(null);
      
      const response = await asyncFunction(...params);
      setData(response.data);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [asyncFunction]);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    execute,
    loading,
    error,
    data,
    reset
  };
};

/**
 * Custom hook for form submissions
 * @param {Function} submitFunction - The submit function
 * @param {Object} options - Options object
 * @returns {Object} - Form submission handlers and state
 */
export const useFormSubmit = (submitFunction, options = {}) => {
  const { onSuccess, onError, resetOnSuccess = false } = options;
  const { execute, loading, error, reset } = useAsync(submitFunction);

  const handleSubmit = useCallback(async (values) => {
    try {
      const result = await execute(values);
      if (onSuccess) {
        onSuccess(result);
      }
      if (resetOnSuccess) {
        reset();
      }
      return result;
    } catch (err) {
      if (onError) {
        onError(err);
      }
    }
  }, [execute, onSuccess, onError, reset, resetOnSuccess]);

  return {
    handleSubmit,
    loading,
    error,
    reset
  };
};

/**
 * Custom hook for data fetching
 * @param {Function} fetchFunction - The fetch function
 * @param {Array} deps - Dependencies array (like useEffect)
 * @returns {Object} - { data, loading, error, refetch }
 */
export const useFetch = (fetchFunction, deps = []) => {
  const { execute, loading, error, data, reset } = useAsync(fetchFunction);

  // Note: This hook requires useEffect to be called in the component
  // return { fetch: execute, loading, error, data, reset };
  
  return {
    fetch: execute,
    loading,
    error,
    data,
    reset
  };
};

export default useAsync;
