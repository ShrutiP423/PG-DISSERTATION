import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom';
import { message } from 'antd';
import axios from 'axios';
import './template.css';
import { Modal } from "./Modal";
import CoverPg from './CoverPg';

const Document = () => {
    const [template, setTemplate] = useState([]);
    const { templateId } = useParams();
    const [modal, setModal] = useState(false);

    useEffect(() => {
        fetchTemplate()
    }, [templateId])

    const fetchTemplate = async (req, res) => {
        try {
            const templateRes = await axios.get(`http://localhost:5000/show/templates/${templateId}`)
            setTemplate(templateRes.data[0])
            console.log(templateRes.data)
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className='template-document'>
            <div className='template-document-left'>
                <h2>{template.title}</h2>
                <div>
                    <button className="template-document-btn" onClick={() => setModal(true)}>
                        {/* <a href={template.filename}>Preview</a> */}Preview
                    </button>

                    {modal === true && (
                        <Modal setModal={setModal} template={template.filename} />
                    )}
                    <button className="template-document-btn">
                        <a href={template.filename}>Download</a>
                    </button>

                </div>
                <div className='template-document-details'>
                    <span className='template-document-detail-hd'>Author: </span><span className='template-document-detail-long'>{template.author}</span>
                    <br />
                    <span className='template-document-detail-hd'>Domain: </span><span className='template-document-detail-long'>{template.domain}</span>
                    <br />
                    <span className='template-document-detail-hd'>Filetype: </span><span className='template-document-detail-long'>{template.filetype}</span>
                    <br />

                    {/* <span className='template-document-detail-hd'>Abstract: </span><span className='template-document-detail-long'>{template.abr}</span> */}
                </div>
            </div>
            <div className='template-document-right'>
                {/* <img src="https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089" alt="" className='template-document-image' /> */}
            <CoverPg pdfUrl = {template.filename}/>
            </div>

            <div>
            </div>
        </div>
    )
}

export default Document
