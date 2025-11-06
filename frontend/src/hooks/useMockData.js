import { useState, useEffect } from 'react';
import { fetchProductsPlaceholder } from '../services/apiPlaceholder';

export function useMockData() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const result = await fetchProductsPlaceholder();
        if (result.error) {
          setError(result.error);
        } else {
          setProducts(result.data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  return { products, loading, error };
}
