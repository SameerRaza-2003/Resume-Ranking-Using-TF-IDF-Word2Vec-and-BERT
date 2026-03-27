import React, { useState, useRef } from 'react';
import axios from 'axios';
import EducationalSection from './components/EducationalSection';
import Results from './components/Results';
import { UploadCloud, FileText, Settings, PlayCircle, Loader2 } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('ranker');
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [selectedAlgos, setSelectedAlgos] = useState({
    'TF-IDF': true,
    'BM25': false,
    'Word2Vec': false,
    'BERT': false
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState({});
  const [errorMSG, setErrorMSG] = useState('');
  
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAlgoChange = (algo) => {
    setSelectedAlgos(prev => ({ ...prev, [algo]: !prev[algo] }));
  };

  const handleRank = async () => {
    if (files.length === 0) {
      setErrorMSG("Please upload at least one resume.");
      return;
    }
    if (!jobDescription.trim()) {
      setErrorMSG("Please provide a job description.");
      return;
    }
    const selectedList = Object.keys(selectedAlgos).filter(k => selectedAlgos[k]);
    if (selectedList.length === 0) {
      setErrorMSG("Please select at least one algorithm.");
      return;
    }

    setErrorMSG('');
    setIsLoading(true);
    setResults({});

    try {
      const formData = new FormData();
      formData.append('job_description', jobDescription);
      formData.append('algorithms', selectedList.join(','));
      files.forEach(file => {
        formData.append('files', file);
      });

      const response = await axios.post('http://localhost:8000/api/rank', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setResults(response.data.results);
    } catch (err) {
      console.error(err);
      setErrorMSG(err.response?.data?.detail || "An error occurred while communicating with the server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Resume Ranker AI</h1>
        <p style={{color: 'var(--secondary-color)', fontSize: '1.2rem', margin: 0}}>
          Rank candidates intelligently with Vector Space Models & GPT-4o-mini
        </p>
      </header>

      <div className="main-tabs">
        <button 
          className={`tab-btn ${activeTab === 'ranker' ? 'active' : ''}`}
          onClick={() => setActiveTab('ranker')}
        >
          <Settings size={18} style={{display: 'inline', marginRight: '8px', verticalAlign: 'middle'}}/>
          Rank Resumes
        </button>
        <button 
          className={`tab-btn ${activeTab === 'edu' ? 'active' : ''}`}
          onClick={() => setActiveTab('edu')}
        >
          <BookOpenIcon />
          How it Works
        </button>
      </div>

      {activeTab === 'edu' ? (
        <EducationalSection />
      ) : (
        <div className="ranker-layout">
          {errorMSG && (
            <div className="card" style={{borderColor: 'var(--danger-color)', backgroundColor: 'rgba(248, 81, 73, 0.1)', color: 'var(--danger-color)', padding: '1rem', textAlign: 'center'}}>
              {errorMSG}
            </div>
          )}

          <div className="card">
            <div className="input-group">
              <label><UploadCloud size={18} style={{display: 'inline', marginRight: '6px', verticalAlign: 'sub'}}/> Upload Resumes (PDF, DOCX)</label>
              <div 
                className="file-upload-area" 
                onClick={() => fileInputRef.current?.click()}
              >
                <div style={{color: 'var(--secondary-color)'}}>
                  <UploadCloud size={40} style={{marginBottom: '10px'}}/>
                  <p>Click or drag and drop files here</p>
                </div>
                <input 
                  type="file" 
                  multiple 
                  accept=".pdf,.docx,.txt"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{display: 'none'}}
                />
              </div>
              
              {files.length > 0 && (
                <ul className="file-list">
                  {files.map((f, idx) => (
                    <li key={idx} className="file-badge">
                      <FileText size={14}/> {f.name}
                      <button 
                        onClick={() => removeFile(idx)}
                        style={{background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', outline: 'none', fontWeight: 'bold'}}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="input-group">
              <label>📝 Job Description</label>
              <textarea 
                rows={6}
                placeholder="Paste the target job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>⚙️ Select Algorithms</label>
              <div className="checkbox-group">
                {Object.keys(selectedAlgos).map(algo => (
                  <label key={algo} className="checkbox-item">
                    <input 
                      type="checkbox" 
                      checked={selectedAlgos[algo]} 
                      onChange={() => handleAlgoChange(algo)} 
                    />
                    {algo}
                  </label>
                ))}
              </div>
            </div>

            <button className="primary-btn" onClick={handleRank} disabled={isLoading || files.length === 0}>
              {isLoading ? (
                <><span className="loading-spinner"/> Processing...</>
              ) : (
                <><PlayCircle size={20} style={{display: 'inline', marginRight: '8px', verticalAlign: 'middle'}}/> Rank Candidates</>
              )}
            </button>
          </div>

          {!isLoading && <Results results={results} jobDescription={jobDescription} />}
        </div>
      )}
    </div>
  );
}

// Inline BookOpen Icon since it's not imported directly above
const BookOpenIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{display: 'inline', marginRight: '8px', verticalAlign: 'middle'}}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
)

export default App;
