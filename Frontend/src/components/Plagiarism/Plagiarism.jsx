import React, { useState } from 'react';
import axios from 'axios';
import './Plagiarism.css';

const Plagiarism = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult([]);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:5000/checkPlagiarism', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
    } catch (error) {
      console.error('Error uploading file', error);
      setError('An error occurred while checking plagiarism.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="Plagiarism">
      <h1>Plagiarism Checker</h1>
      <form onSubmit={handleUpload}>
        <input type="file" onChange={handleFileChange} />
        <button type="submit" disabled={!file || loading}>
          {loading ? 'Checking...' : 'Check Plagiarism'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {result.length > 0 && (
        <div className="result">
          <h3>Plagiarism Results:</h3>
          {result.map((res, index) => (
            <p
              key={index}
              className={parseFloat(res.percentage) > 80 ? 'highlight' : ''}
            >
              {res.fileName}: {res.percentage}% plagiarism detected
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

export default Plagiarism;
