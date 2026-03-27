import React from 'react';
import { BookOpen, Search, Network, Brain } from 'lucide-react';

const EducationalSection = () => {
  return (
    <div className="card edu-section">
      <h3><BookOpen size={24} style={{display: 'inline', marginRight: '10px', verticalAlign: 'middle', color: '#58a6ff'}}/> How Do These Algorithms Work?</h3>
      <p style={{color: '#8b949e', marginBottom: '2rem'}}>
        This platform uses various <strong>Vector Space Models</strong> and advanced NLP to compare resumes against job descriptions. Here's a quick breakdown of what happens under the hood.
      </p>

      <div className="edu-grid">
        <div className="edu-card">
          <h4><Search size={20}/> TF-IDF</h4>
          <p>
            <strong>Term Frequency - Inverse Document Frequency</strong> evaluates how relevant a word is to a document in a collection. It scores words higher if they appear frequently in a specific resume but rarely across all resumes, highlighting unique skills.
          </p>
        </div>

        <div className="edu-card">
          <h4><Search size={20}/> BM25</h4>
          <p>
            An improvement over TF-IDF, <strong>BM25</strong> is a probabilistic scoring model. It accounts for term frequency saturation (repeating a keyword 100 times won't make the score 100x better) and normalizes for document length (shorter resumes aren't unfairly penalized).
          </p>
        </div>

        <div className="edu-card">
          <h4><Network size={20}/> Word2Vec</h4>
          <p>
            Unlike keyword matching, <strong>Word2Vec</strong> understands <em>context</em> and semantic similarity. It maps words to dense mathematical vectors. Words with similar meanings (e.g., "developer" and "programmer") are closer together in the vector space, allowing it to find relevant candidates even if they don't use the exact keywords from the job description.
          </p>
        </div>

        <div className="edu-card">
          <h4><Brain size={20}/> BERT</h4>
          <p>
            <strong>Bidirectional Encoder Representations from Transformers</strong> is a deep learning model by Google. It reads text bidirectionally to understand the complete context of a word in a sentence. It provides the most nuanced semantic matching, catching complex phrasing and implicit skills.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EducationalSection;
