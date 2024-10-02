import React, { useState } from 'react';
import './dashboard.css'; // Optional: for styling the modal
import axios from 'axios';

const PublishModal = ({ isOpen, closeModal, id, name }) => {
    // State to manage the name input
    const [image, setImage] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const MAX_FILE_SIZE = 1 * 1024 * 1024;
    console.log(name)

    function previewFiles(file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result);
            console.log(reader.result); // Log the result
        };
        reader.onerror = () => {
            console.error('Error reading file');
        };
        reader.readAsDataURL(file);
    }
    const handleChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            if (file.size > MAX_FILE_SIZE) {
                message.error('File size exceeds the 1MB limit. Please select a smaller file.');
                return; // Exit the function to prevent further processing
            }
            console.log(file);
            setImageFile(file);
            previewFiles(file);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/dissertation/${id}/publish`, {image:image})
            console.log(`Permission to publish granted by ${name}`);
            closeModal(); // Close the modal after submitting
        } catch (error) {

        }
        // Handle permission logic here

    };

    if (!isOpen) return null; // If modal is closed, render nothing

    return (
        <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
                <div className="close-btn" onClick={closeModal}>
                    &times;
                </div>
                <div className="modal-header">
                    <h2>Permission to Publish</h2>

                </div>
                <div className="modal-body">
                    <p>By clicking the button below, you agree to the terms and conditions of publication. The following information will be displayed publicly:</p>
                    <ul className='publish-ul'>
                        <li>Name</li>
                        <li>Dissertation topic, description</li>
                        <li>Guide</li>
                        <li>Final Submission file</li>
                    </ul>
                    <form onSubmit={handleSubmit} className='publish-form'>
                        <div className="row">
                            <label>
                                Name</label>
                            <p
                                className='common-pg-submit-form-input'

                            >{name}</p></div>
                        <div className="row">
                            <label>
                                Attach Cover Photo<sup className='common-pg-necessary-sup'>*</sup> </label>
                            <input
                                type="file" accept="image/*" onChange={handleChange}
                                required
                            /></div>

                        <button type="submit">Grant Permission</button>
                    </form>
                    {name && (
                        <p>
                            You are granting permission to publish content with the name: <strong>{name}</strong>.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PublishModal;
