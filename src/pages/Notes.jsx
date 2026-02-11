import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Notes({ user }) {
  const [text, setText] = useState('');
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [loading, setLoading] = useState(false);

  const getAuthToken = async () => {
    if (user && user.getIdToken) {
      return await user.getIdToken();
    }
    return null;
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const token = await getAuthToken();
      const config = {
        headers: {}
      };
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      const params = new URLSearchParams({
        userId: user.uid,
        userEmail: user.email
      });
      const res = await axios.get(`https://backend123-amv6.onrender.com/notes?${params}`, config);
      setNotes(res.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch notes. Make sure the backend is running.');
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  const addNote = async () => {
    if (!text.trim()) {
      setError('Please enter a note');
      return;
    }
    try {
      setError('');
      setSuccess('');

      const noteData = {
        text: text.trim(),
        userId: user?.uid
      };

      await axios.post(`https://backend123-amv6.onrender.com/notes`, noteData);

      setText('');
      setSuccess('✅ Note created!');
      setTimeout(() => setSuccess(''), 2000);
      fetchNotes();
    } catch (err) {
      setError('Failed to add note: ' + (err.response?.data?.error || err.message));
      console.error('Error adding note:', err);
    }
  };

  const deleteNote = async (id) => {
    try {
      const params = new URLSearchParams({
        userId: user.uid
      });
      await axios.delete(`https://backend123-amv6.onrender.com/${id}?${params}`);
      setSuccess('Note deleted successfully');
      setTimeout(() => setSuccess(''), 2000);
      fetchNotes();
    } catch (err) {
      setError('Failed to delete note');
      console.error('Error deleting note:', err);
    }
  };

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  return (
    <div className="notes-container">
      <h2>📝 Your Notes</h2>
      
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}
      
      <div className="note-input-group">
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && addNote()}
          placeholder="Enter a new note..."
          className="note-input"
        />
        <button onClick={addNote} className="add-btn">
          ✓ Add
        </button>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#999' }}>Loading notes...</p>
      ) : notes.length === 0 ? (
        <p className="no-notes">No notes yet. Create your first note! 📌</p>
      ) : (
        <ul className="notes-list">
          {notes.map(n => (
            <li key={n._id} className="note-item">
              <div style={{ flex: 1 }}>
                <div className="note-text">{n.text}</div>
              </div>
              <button
                onClick={() => deleteNote(n._id)}
                className="delete-btn"
              >
                🗑️ Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

