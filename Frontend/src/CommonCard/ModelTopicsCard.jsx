import React, {useState} from 'react'
import './topicscard.css'

const ModelTopics = ({ title, description }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Function to toggle the expanded state
  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="topic-card topic-model-card">
      <h5>{title}</h5>
      <p><strong>Description:</strong>
        {isExpanded ? description : `${description.slice(0, 100)}... `}
        <span
          onClick={handleToggle}
          className='topic-card-show-more'
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </span>
      </p>
    </div>
  )
}

export default ModelTopics
