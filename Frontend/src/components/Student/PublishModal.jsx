import React, { useState } from 'react';
import './publishModal.css'; // Optional: for styling the modal
import { Form, Input, Button, message } from 'antd';
import { UserOutlined, UploadOutlined } from '@ant-design/icons';
import axios from 'axios';

const PublishModal = ({ isOpen, closeModal, id, name }) => {
    // State to manage the name input
    const [image, setImage] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const MAX_FILE_SIZE = 1 * 1024 * 1024;
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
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
                message.error({content: 'File size exceeds the 1MB limit. Please select a smaller file.', duration: 3});
                return; // Exit the function to prevent further processing
            }
            console.log(file);
            setImageFile(file);
            previewFiles(file);
        }
    }

    const handleSubmit = async () => {
        setLoading(true)
        // e.preventDefault();
        try {
            const response = await axios.put(`http://localhost:5000/dissertation/${id}/publish`, { image: image })
            if (response.status === 200) {
                console.log(`Permission to publish granted by ${name}`);
                closeModal(); // Close the modal after submitting
            }

        } catch (error) {
            message.error({
                content: `Error! ${error}`,
                duration: 3
            })
        }
        // Handle permission logic here
        setLoading(false)
    };

    const onFinishFailed = (errorInfo) => {
        message.error({content:`Failed ${errorInfo}`, duration: 3});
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
                    <ul className='d-publish-ul'>
                        <li>Name</li>
                        <li>Dissertation topic, description</li>
                        <li>Guide</li>
                        <li>Final Submission file</li>
                    </ul>

                    <Form form={form} onFinish={handleSubmit} className='d-publish-form' onFinishFailed={onFinishFailed}>

                        <Form.Item
                            label="Name :"
                            name="name"
                            rules={[{ required: true, message: 'Please input your name!' },
                            {
                                validator: (_, value) =>
                                    value === name ? Promise.resolve() : Promise.reject(new Error(`The name must match ${name}!`)),
                            },
                            ]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            label="Upload Cover Image :"
                            name="image"
                            rules={[{ required: true, message: 'Please upload your image!' }]}
                        >
                            <Input type="file" accept="image/*" onChange={handleChange}
                            />
                        </Form.Item>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" loading={loading}  >
                                Grant permission
                            </Button>
                        </Form.Item>
                    </Form>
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
