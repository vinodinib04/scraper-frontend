// pages/index.js
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const scrapeSite = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('url', url);

      const res = await fetch('https://your-scraper-service.onrender.com/scrape', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) throw new Error('Failed to fetch');

      const data = await res.json();
      setResult(data);

      const { error } = await supabase
        .from('scraped_content')
        .insert([{ site: data.site, items: JSON.stringify(data.items) }]);

      if (error) {
        console.error('Supabase error:', error.message);
      }

    } catch (error) {
      console.error('Error:', error.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <h1>Web Scraper</h1>
      <input
        type="text"
        placeholder="Enter website URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ width: '300px', padding: '0.5rem' }}
      />
      <button onClick={scrapeSite} disabled={loading} style={{ marginLeft: '1rem', padding: '0.5rem 1rem' }}>
        {loading ? 'Scraping...' : 'Scrape'}
      </button>

      {result && (
        <div style={{ marginTop: '2rem' }}>
          <h2>Results from {result.site}</h2>
          {result.items.map((item, index) => (
            <div key={index} style={{ marginBottom: '2rem' }}>
              <h3>{item.title}</h3>
              <pre style={{ whiteSpace: 'pre-wrap', background: '#f4f4f4', padding: '1rem' }}>
                {item.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
