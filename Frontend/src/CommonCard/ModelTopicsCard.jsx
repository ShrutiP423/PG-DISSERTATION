import React from 'react'
import './topicscard.css'

const ModelTopics = ({ title, description }) => {
  return (
    <div className="topic-card topic-model-card">
      <h5>{title}</h5>
      <p><strong>Description:</strong> {description.slice(0,300)}</p>
    </div>
  )
}

export default ModelTopics
