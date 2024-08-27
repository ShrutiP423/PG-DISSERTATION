import React, { useState } from 'react';
import { Form, Input, Button, Upload, message, Row, Col, Select, Checkbox } from 'antd';
import { UserOutlined, UploadOutlined } from '@ant-design/icons';
import { useAuth } from '../../../AuthContext';
import Lottie from 'lottie-react';
import HeadAnim from '../../../assests/HeadAnimation.json';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './StudentSignUp.css';

const { Option } = Select;

const StudentSignUp = () => {

    //const { useremail } = useAuth();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { userId } = useParams();
    const [imageFile, setImageFile] = useState(null);
    const [image, setImage] = useState("");
    const MAX_FILE_SIZE = 1 * 1024 * 1024;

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
    const onFinish = async (values) => {
        setLoading(true);
        try {
            console.log(values);
            const requestData = {
                ...values,
                userId: userId,
                image: image
            };
            const response = await axios.post('http://localhost:5000/signup/student', requestData);
            if (response.status == 200) {
                console.log('Student Register succesfully!');
                navigate(`/${userId}`);
            }
        } catch (err) {
            console.error('Error: ', err);
        }
        setLoading(false);

    }

    const onFinishFailed = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    const uploadProps = {
        maxCount: 1,
        beforeUpload: () => false,
    };


    /**  <div className="sign-left">
            <div className="anim-div">
          <Lottie animationData={HeadAnim}/>
            </div>
          </div> */
    return (
        <>
            <div className="student_sign_main">
                <div className="student_sign_right">

                    <div className="student_signup_form">
                        <h2>Sign Up for Student</h2>
                        <Form form={form} layout='vertical' onFinish={onFinish} onFinishFailed={onFinishFailed}>
                            <Row gutter={[16, 16]}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Name :"
                                        name="name"
                                        rules={[{ required: true, message: 'Please input your name!' }]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Upload Image :"
                                        name="image"
                                        rules={[{ required: true, message: 'Please upload your image!' }]}
                                    >
                                        <Input type="file" accept="image/*" onChange={handleChange}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Gender :"
                                        name="gender"
                                        rules={[{ required: true, message: 'Please select your gender!' }]}

                                    >
                                        <Select placeholder="Select gender" id='student_sign_select' >
                                            <Option value="male" >Male</Option>
                                            <Option value="female">Female</Option>
                                            <Option value="other">Other</Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12} >
                                    <Form.Item
                                        label="PRN :"
                                        name="prn"
                                        rules={[
                                            { required: true, message: 'Please input yourPRN!' },
                                        ]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Degree :"
                                        name="degree"
                                        rules={[{ required: true, message: 'Please input your degree' }]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Branch :"
                                        name="branch"
                                        rules={[{ required: true, message: 'Please input Branch' }]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Phone Number :"
                                        name="number"
                                        rules={[
                                            { required: true, message: 'Please input your phone number!' },
                                            { pattern: /^[0-9]+$/, message: 'Please enter a valid phone number!' },
                                        ]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label="Year of Passing out :"
                                        name="passingYear"
                                        rules={[
                                            { required: true, message: 'Please input your passing year!' },
                                        ]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={24}>
                                    <Form.Item
                                        label="College :"
                                        name="college"
                                        rules={[
                                            { required: true, message: 'Please input your college name!' },
                                        ]}
                                    >
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={24}>
                                    <Form.Item
                                        name="acceptPolicies"
                                        valuePropName="checked"
                                        rules={[
                                            { validator: (_, value) => value ? Promise.resolve() : Promise.reject('Please accept the policies') }
                                        ]}
                                    >
                                        <Checkbox>I agree to the <Link>Terms & Condition</Link></Checkbox>
                                    </Form.Item>
                                </Col>
                                
                            </Row>
                            <Form.Item>
                                <Button type="primary" htmlType="submit" loading={loading} >
                                    Sign Up
                                </Button>
                            </Form.Item>
                        </Form>
                    </div>
                </div>
                {image && <img src={image} alt="Preview" style={{ width: '100px', height: '100px' }} />}


            </div>


        </>

    );
};

export default StudentSignUp;
