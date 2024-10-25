import React from 'react'
import './topicscard.css'

const TopicCard= ({ title, description, keywords, link})=> {
  return (
    <div className="topic-card topic-dataset-card">
        <h5>{title}</h5>
        <p>{description.slice(0,300)}</p>
        <p><strong>Keywords: </strong>{keywords}</p>
        <p><strong>Link: </strong><a href={link} target='_blank'>{link}</a></p>
    </div>
  )
}

export default TopicCard
