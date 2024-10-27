import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom';
import { message } from 'antd';
import axios from 'axios';
import './template.css';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { ref, uploadBytes, getDownloadURL, updateMetadata } from "firebase/storage"; // Assuming you're using Firebase storage
import { storage } from "../../firebase"; // Import your Firebase config
import { IoIosArrowBack } from 'react-icons/io';
import { ClipLoader } from 'react-spinners';


const Document = () => {
    const [template, setTemplate] = useState([]);
    const { templateId } = useParams();
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchTemplate()
    }, [templateId])


    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    const fetchTemplate = async () => {
        try {
            const templateRes = await axios.get(`http://localhost:5000/show/templates/${templateId}`)
            setTemplate(templateRes.data[0])
            console.log(templateRes.data)
        } catch (error) {
            console.error(error)
        }
        setLoading(false)
    }

    const handleBack = ()=>{
        window.history.back()
    }

    const googleDocsUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(template.fileUrl)}&embedded=true`;

    return (
        <div className="common-pg-contents">
              <div className="back-arrow-div" >
                    <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
                </div>
            {loading ? (<>
                <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
                <p>Loading...</p>
            </>) : (<>
              
                <div className='template-document'>
                    <div className='template-document-left'>
                        <h2>{template.title}</h2>
                        <div>

                            <button onClick={() => window.open(googleDocsUrl, '_blank')} className="template-document-btn">
                                Preview
                            </button>

                            <button className="template-document-btn">
                                <a href={template.filename}>Download</a>
                            </button>

                        </div>
                        <div className='template-document-details'>
                            <p>
                                <span className='template-document-detail-hd'>Author: </span>
                                <span className='template-document-detail-long'>{template.author}</span>
                            </p>
                            <p>
                                <span className='template-document-detail-hd'>Domain: </span>
                                <span className='template-document-detail-long'>{template.domain}</span>
                            </p>
                            <p>
                                <span className='template-document-detail-hd'>Filetype: </span>
                                <span className='template-document-detail-long'>{template.filetype}</span>
                            </p>

                            {/* <span className='template-document-detail-hd'>Abstract: </span><span className='template-document-detail-long'>{template.abr}</span> */}
                        </div>
                    </div>
                    <div className='template-document-right'>
                        {/* <img src="https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089" alt="" className='template-document-image' /> */}
                        <AdvancedImage cldImg={cld
                            .image(`${template.image}`)
                            .format('auto')
                            .quality('auto')
                            .resize(auto().gravity(autoGravity()).width(300).height(300))}
                            className='doc-cover-image' />
                    </div>

                    <div>
                    </div>
                </div></>)}
        </div>
    )
}

export default Document;
