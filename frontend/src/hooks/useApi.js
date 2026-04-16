// src/hooks/useApi.js
import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';

// Custom hook for GET requests
export const useApiGet = (endpoint, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!endpoint) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiService.get(endpoint);
      setData(result);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    fetchData();
  }, [fetchData, ...dependencies]);

  return { data, loading, error, refetch: fetchData };
};

// Custom hook for POST requests
export const useApiPost = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const postData = useCallback(async (endpoint, data) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiService.post(endpoint, data);
      return result;
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Failed to submit data';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { postData, loading, error, clearError: () => setError(null) };
};

// Example usage in a component:
/*
import { useApiGet, useApiPost } from '../hooks/useApi';

function MyComponent() {
  // GET request
  const { data: items, loading: loadingItems, error: itemsError, refetch } = useApiGet('/items');
  
  // POST request
  const { postData, loading: posting, error: postError } = useApiPost();
  
  const handleSubmit = async (formData) => {
    try {
      await postData('/users', formData);
      refetch(); // Refresh the items list
    } catch (error) {
      // Error is handled by the hook
    }
  };
  
  return (
    // Your component JSX
  );
}
*/