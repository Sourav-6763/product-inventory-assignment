import { useEffect, useState } from 'react';
import { errorText } from '../services/api';


export default function useFetch(request, arg) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    try {
      setData(await request(arg));
      setError('');
    } catch (e) {
      setError(errorText(e));
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [request, arg]);

  return { data, loading, error, reload: load };
}
