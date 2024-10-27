import React,{useState} from 'react'
import './topicscard.css'

const TopicCard= ({ title, description, keywords, link})=> {
  const [isExpanded, setIsExpanded] = useState(false);

  // Function to toggle the expanded state
  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };
  return (
    <div className="topic-card topic-dataset-card">
        <h5>{title}</h5>
        <p>{isExpanded ? description : `${description.slice(0, 100)}... `}
        <span
          onClick={handleToggle}
          className='topic-card-show-more'
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </span></p>
        <p><strong>Keywords: </strong>{keywords}</p>
        <p><strong>Link: </strong><a href={link} target='_blank'>{link}</a></p>
    </div>
  )
}

export default TopicCard
