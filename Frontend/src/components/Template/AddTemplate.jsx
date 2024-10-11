import { message } from 'antd';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../firebase";
import { v4 } from "uuid";
import { useAuth } from '../../AuthContext';

function AddTemplate() {
    const { userId } = useAuth();
    const [fileUrl, setFileUrl] = useState('');
    const [formData, setFormData] = useState({
        adminId:'',
        title: '',
        author:'',
        domain: '',
        filetype: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
            adminId:userId
        });
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        console.log(file.name)
        setFileUrl('');
        if (file) {
            const imageRef = ref(storage, `templates/${ v4() + '_' + file.name}`);
            await uploadBytes(imageRef, file);
            const downloadURL = await getDownloadURL(imageRef);
            setFileUrl(downloadURL);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formDataToSend = {
            adminId: userId,
            domain: formData.domain,
            author: formData.author,
            title: formData.title,
            filetype: formData.filetype,
            filename: fileUrl
        };

        try {
            const response = await fetch(`http://localhost:5000/${userId}/templates/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formDataToSend)
            });

            if (response.ok) {
                message.success('Work submitted!')

                setFormData({
                    adminId:'',
                    title: '',
                    domain: '',
                    filetype: '',
                    author: ''
                });

            } else {
                message.error('Failed to add work');
            }
        } catch (error) {
            message.error('Error adding work:', error);
        }
    }

    return (
        <div>
            <div>
                <form encType='multipart/form-data' onSubmit={handleSubmit} className='common-pg-add-work-form'>
                    <h4>Template</h4>

                    <div className="row">
                        <label>
                            Title<sup className='common-pg-necessary-sup'>*</sup></label>
                        <input
                            type="text"
                            name="title"
                            className='common-pg-submit-form-input'
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />

                    </div>
                    <div className="row">
                        <label>
                            Domain<sup className='common-pg-necessary-sup'>*</sup></label>
                        <input
                            type="text"
                            name="domain"
                            className='common-pg-submit-form-input'
                            value={formData.domain}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="row">
                        <label>
                            Author<sup className='common-pg-necessary-sup'>*</sup></label>
                        <input
                            type="text"
                            name="author"
                            className='common-pg-submit-form-input'
                            value={formData.author}
                            onChange={handleChange}
                            required
                        />

                    </div>
                    <div className="row">
                        <label>
                            Filetype<sup className='common-pg-necessary-sup'>*</sup> </label>
                        <select name="filetype" id="filetype">
                            <option value=".doc">.doc</option>
                            <option value=".ppt">.ppt</option>
                            <option value=".pdf">.pdf</option>
                            <option value="zip">.zip</option>
                        </select>
                    </div>
                    <div className="row">
                        <label>
                            File<sup className='common-pg-necessary-sup'>*</sup> </label>
                        <input
                            type="file"
                            name="files"
                            className='common-pg-submit-form-input'
                            onChange={handleFileChange}
                            required
                        />

                    </div>
                    <button type="submit" className='common-pg-submit'>Submit</button>
                </form>
            </div>

        </div>
    )
}

export default AddTemplate
