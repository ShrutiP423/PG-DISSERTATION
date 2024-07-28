import React from 'react'
import { Link } from 'react-router-dom'
import './template.css'

function Document() {
    return (
        <div className='template-document'>
            <div className='template-document-left'>
                <h2>Lorem ipsum dolor sit amet.</h2>
                <div>
                    <button className="template-document-btn">
                        <Link to="/templates">Open editor</Link>
                    </button>
                    <button className="template-document-btn">
                        <Link to="/templates">View Source</Link>
                    </button>
                    <button className="template-document-btn">
                        <Link to="/templates">Download</Link>
                    </button>
                </div>
                <div className='template-document-details'>
                    <span className='template-document-detail-hd'>Author: </span><span className='template-document-detail-long'>Lorem, ipsum dolor.</span>
                    <br />
                    <span className='template-document-detail-hd'>Liscence: </span><span className='template-document-detail-long'>Lorem, ipsum dolor.</span>
                    <br />
                    <span className='template-document-detail-hd'>Abstract: </span><span className='template-document-detail-long'>Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet consectetur adipisicing elit. Fuga molestias ex, deserunt dolores omnis voluptatum! Deleniti ut hic quae corrupti vero, natus atque exercitationem nam doloribus, quibusdam nulla asperiores sapiente!</span>
                </div>
            </div>
            <div className='template-document-right'>
                <img src="https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089" alt="" className='template-document-image' />
            </div>

        </div>
    )
}

export default Document
