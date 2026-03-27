import React, { useState } from 'react';
import axios from 'axios';
import { Award, CheckCircle, Search, AlertCircle, FileText } from 'lucide-react';

const Results = ({ results, jobDescription }) => {
  const [explanations, setExplanations] = useState({});
  const [evaluating, setEvaluating] = useState({});

  const handleEvaluate = async (algo, file_name, resume_text, score) => {
    const key = `${algo}-${file_name}`;
    setEvaluating(prev => ({ ...prev, [key]: true }));

    try {
      const formData = new FormData();
      formData.append('job_description', jobDescription);
      formData.append('algorithm', algo);
      formData.append('resume_text', resume_text);
      formData.append('score', score);

      const response = await axios.post('http://localhost:8000/api/evaluate', formData);
      setExplanations(prev => ({ ...prev, [key]: response.data.explanation }));
    } catch (error) {
      console.error("Evaluation failed", error);
      setExplanations(prev => ({ ...prev, [key]: "❌ Failed to evaluate with OpenAI. Please try again or check your API key."}));
    } finally {
      setEvaluating(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleEvaluateAll = async (algo, data) => {
    // We do them sequentially or concurrently. Doing it with Promise.all for speed.
    const promises = data.map(item => {
      const key = `${algo}-${item.file_name}`;
      if (!explanations[key]) {
        return handleEvaluate(algo, item.file_name, item.resume_text, item.score);
      }
      return Promise.resolve();
    });
    await Promise.all(promises);
  };

  if (!results || Object.keys(results).length === 0) return null;

  return (
    <div className="results-container">
      <h2><Award style={{display: 'inline', color: '#ffd700', marginRight: '10px'}}/> Ranking Results</h2>
      
      {Object.entries(results).map(([algo, data]) => (
        <div key={algo} className="card algo-section">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', paddingBottom: '0.5rem'}}>
            <h3 className="algo-title" style={{borderBottom: 'none', marginBottom: 0}}>{algo} Top Rankings</h3>
            <button 
              className="primary-btn" 
              style={{width: 'auto', padding: '0.5rem 1rem', fontSize: '0.9rem'}} 
              onClick={() => handleEvaluateAll(algo, data)}
            >
              🚀 Evaluate All with AI
            </button>
          </div>
          
          {data.map((item, index) => {
            const expKey = `${algo}-${item.file_name}`;
            const isEvaluating = evaluating[expKey];
            const explanation = explanations[expKey];
            
            return (
              <div key={item.file_name} className="result-card">
                <div className="result-header">
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                    <span style={{fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--secondary-color)'}}>#{index + 1}</span>
                    <h4 style={{margin: 0, display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <FileText size={18}/> {item.file_name}
                    </h4>
                  </div>
                  <div className="score-badge">
                    Score: {typeof item.score === 'number' ? item.score.toFixed(4) : item.score}
                  </div>
                </div>
                
                <button 
                  className="evaluate-btn"
                  onClick={() => handleEvaluate(algo, item.file_name, item.resume_text, item.score)}
                  disabled={isEvaluating}
                >
                  {isEvaluating ? (
                    <><span className="loading-spinner" style={{width: '12px', height: '12px', borderWidth: '2px'}}/> Analyzing...</>
                  ) : explanation ? (
                    <><CheckCircle size={14} style={{display: 'inline', verticalAlign: 'middle', marginRight: '5px'}}/> Re-evaluate with OpenAI</>
                  ) : (
                    <><Search size={14} style={{display: 'inline', verticalAlign: 'middle', marginRight: '5px'}}/> Evaluate with GPT-4o-mini</>
                  )}
                </button>

                {explanation && (
                  <div className={`explanation-box ${explanation.includes('Good Fit:') ? 'good-fit' : 'bad-fit'}`}
                       style={{ 
                         borderLeftColor: explanation.includes('Good Fit') ? 'var(--success-color)' : 
                                          explanation.includes('Bad Fit') ? 'var(--danger-color)' : 'var(--primary-color)',
                         backgroundColor: explanation.includes('Good Fit') ? 'rgba(46, 160, 67, 0.05)' : 
                                          explanation.includes('Bad Fit') ? 'rgba(248, 81, 73, 0.05)' : 'rgba(0,0,0,0.2)'
                       }}>
                    {explanation.includes('Good Fit') ? <CheckCircle color="var(--success-color)" size={16} style={{marginRight: '8px', verticalAlign: 'middle'}}/> :
                     explanation.includes('Bad Fit') ? <AlertCircle color="var(--danger-color)" size={16} style={{marginRight: '8px', verticalAlign: 'middle'}}/> : null}
                    {explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default Results;
