
import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // --- 1. STATE MANAGEMENT ---
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Persistence: Get saved quotes from LocalStorage on load
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('zenquote_collection');
    return saved ? JSON.parse(saved) : [];
  });

  // Effect: Save to LocalStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem('zenquote_collection', JSON.stringify(favorites));
  }, [favorites]);

  // --- 2. DATA FETCHING (DUMMYJSON) ---
  const fetchQuote = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://dummyjson.com/quotes/random');
      const data = await response.json();
      
      // Mapping API response to our component state
      setQuote({
        _id: data.id,
        content: data.quote,
        author: data.author
      });
    } catch (err) {
      console.error("Connection Error:", err);
      // Fallback in case of network issues
      setQuote({ 
        _id: '999', 
        content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", 
        author: "Winston Churchill" 
      });
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch when the app mounts
  useEffect(() => { fetchQuote(); }, []);

  // --- 3. INTERACTION LOGIC ---
  const toggleLike = () => {
    if (!quote) return;
    const isAlreadyFav = favorites.some(f => f._id === quote._id);
    if (isAlreadyFav) {
      // Remove if already liked
      setFavorites(favorites.filter(f => f._id !== quote._id));
    } else {
      // Add to favorites array
      setFavorites([...favorites, quote]);
    }
  };

  const removeFav = (id) => setFavorites(favorites.filter(f => f._id !== id));

  // Derived State: Filtering the list based on search input
  const filteredFavs = favorites.filter(f => 
    f.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- 4. RENDER (JSX) ---
  return (
    <div className="app-container">
      <header className="header">
        <h1>ZenQuote</h1>
        <p>Your personal sanctuary for daily mindfulness.</p>
      </header>

      <main className="main-card">
        {loading ? (
          <div className="loader-box">
            <h2 className="quote-text">Gathering thoughts...</h2>
          </div>
        ) : (
          <>
            <div className="quote-tag">Daily Reflection</div>
            <div className="quote-text">"{quote?.content}"</div>
            <div className="quote-author">— {quote?.author}</div>
          </>
        )}
        
        <div className="controls">
          <button className="btn btn-generate" onClick={fetchQuote} disabled={loading}>
            {loading ? 'Thinking...' : 'Refresh Quote ✨'}
          </button>
          <button 
            className={`btn btn-like ${favorites.some(f => f._id === quote?._id) ? 'active' : ''}`} 
            onClick={toggleLike}
          >
            {favorites.some(f => f._id === quote?._id) ? 'Saved to Vault ✅' : 'Save to Vault ❤️'}
          </button>
        </div>
      </main>

      <section className="favorites-section">
        <div className="section-header">
          <h2>Your Vault ({favorites.length})</h2>
          <input 
            type="text" 
            placeholder="Search your saved wisdom..." 
            className="search-box"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="favorites-grid">
          {filteredFavs.map(fav => (
            <div key={fav._id} className="fav-card">
              <button className="delete-btn" onClick={() => removeFav(fav._id)}>✕</button>
              <p>"{fav.content}"</p>
              <small>— {fav.author}</small>
            </div>
          ))}
        </div>
        
        {filteredFavs.length === 0 && (
          <p className="empty-msg">No entries found in your vault.</p>
        )}
      </section>
    </div>
  );
}

export default App;