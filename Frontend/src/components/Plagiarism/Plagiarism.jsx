import React, { useState } from 'react';
import axios from 'axios';
import './Plagiarism.css';

const Plagiarism = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState([]);
  const [averagePercentage, setAveragePercentage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [checked, setChecked] = useState(false); // State to track if checking is done

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult([]);
    setAveragePercentage(null);
    setChecked(false); // Reset the check flag when a new upload starts

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:5000/checkPlagiarism', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data.plagiarismResults);
      setAveragePercentage(response.data.averagePlagiarismPercentage);
    } catch (error) {
      console.error('Error uploading file', error);
      setError('An error occurred while checking plagiarism.');
    } finally {
      setLoading(false);
      setChecked(true); // Mark that the checking has been done
    }
  };

  // Filter results to show only those with more than 50% plagiarism
  const filteredResults = result.filter(res => parseFloat(res.percentage) > 50);

  // Condition to check if either average percentage or any file percentage is above 50
  const isPlagiarismFound = averagePercentage > 50 || filteredResults.length > 0;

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

      {/* Always show average plagiarism percentage if it exists */}
      {averagePercentage !== null && (
        <div className="average-result">
          <h3>Average Plagiarism Percentage:</h3>
          <p>{averagePercentage}%</p>
        </div>
      )}

      {/* Show message if either average or individual files have > 50% plagiarism */}
      {checked && isPlagiarismFound && (
        <p className="highlight">Plagiarism found!</p>
      )}

      {/* Show filtered results if any */}
      {filteredResults.length > 0 && (
        <div className="result">
          <h3>Files with Plagiarism Above 50%:</h3>
          {filteredResults.map((res, index) => (
            <p key={index} >
              {res.fileName}: {res.percentage}% plagiarism detected
            </p>
          ))}
        </div>
      )}

      {/* Show message if no files match the > 50% plagiarism criteria after checking */}
      {checked && filteredResults.length === 0 && !loading && (
        <p>No files detected with more than 50% plagiarism.</p>
      )}
    </div>
  );
};

export default Plagiarism;
