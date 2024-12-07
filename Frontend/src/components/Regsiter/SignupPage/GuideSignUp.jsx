import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Upload, message, Row, Col, Select, Checkbox, Radio } from 'antd';
import { UserOutlined, UploadOutlined } from '@ant-design/icons';
import { useAuth } from '../../../AuthContext';
import Lottie from 'lottie-react';
import HeadAnim from '../../../assests/HeadAnimation.json';
import axios from 'axios';
import { Link, useNavigate, useParams } from "react-router-dom";
import './GuideSignUp.css';

const { Option } = Select;

const GuideSignUp = () => {
  //const navigate = useNavigate();
  //const { useremail } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  //const [imageFile, setImageFile] = useState(null);
  const navigate = useNavigate();
  const { userId } = useParams();
  const [imageFile, setImageFile] = useState(null);
  const [image, setImage] = useState("");
  const MAX_FILE_SIZE = 1 * 1024 * 1024;
  const [college, setCollege] = useState([]);
  const [departments, setDepartments] = useState([]);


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
  const onFinish = async (values) => {
    setLoading(true);
    try {
      console.log(values);
      const requestData = {
        ...values,
        userId: userId,
        image: image
      }
      const response = await axios.post('http://localhost:5000/signup/guide', requestData);
      if (response.status == 200) {
        console.log('Guide Register succesfully!');
        navigate(`/login`);
      }
    } catch (err) {
      console.error('Error: ', err);
    }
    setLoading(false);
  };
  /*const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };*/
  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const collegeResponse = await axios.get(`http://localhost:5000/show/colleges`);
        setCollege(collegeResponse.data)
      } catch (error) {
        console.error('Failed to fetch colleges');
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [userId])


  const handleCollegeChange = async (value) => {
    setLoading(true);
    try {
      const departmentResponse = await axios.get(`http://localhost:5000/${value}/show/departments`);
      setDepartments(departmentResponse.data);
    } catch (error) {
      console.error('Failed to fetch departments');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  /**  <div className="sign-left">
           <div className="anim-div">
         <Lottie animationData={SignUpG}/>
           </div>
         </div>    */
  return (
    <>
      <div className="guide_sign_main">

        <div className="guide_sign_right">
          <div className="guide_signup_form">
            <h2>Sign Up for Guide</h2>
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

                <Col xs={24} sm={12} >
                  <Form.Item
                    label="UID :"
                    name="uid"
                    rules={[
                      { required: true, message: 'Please input your id!' },
                    ]}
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
                      { pattern: /^\d{10}$/, message: 'Please enter a valid phone number!' },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Academic Qualification :"
                    name="qualification"
                    rules={[
                      { required: true, message: 'Please input your Qualification!' },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="College :"
                    name="college"
                    rules={[
                      { required: true, message: 'Please input your college name!' },
                    ]}
                  >
                    <Select placeholder="Select your college" onChange={handleCollegeChange}>
                      {college.map((college) => (
                        <Option key={college.collegeId} value={college.collegeId}>
                          {college.collegeName}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Department :"
                    name="department"
                    rules={[
                      { required: true, message: 'Please input your department!' },
                    ]}
                  >
                    <Select placeholder="Select your department">
                      {departments.map((department) => (
                        <Option key={department.departmentId} value={department.departmentId}>
                          {department.departmentName}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Year of Experience :"
                    name="experience"
                    rules={[
                      { required: true, message: 'Please input your Experience' },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Area of Specialization :"
                    name="specialization"
                    rules={[
                      { required: true, message: 'Please input your specialization' },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Gender :"
                    name="gender"
                    rules={[{ required: true, message: 'Please select your gender!' }]}
                  >
                    <Radio.Group>
                      <Radio value="male">Male</Radio>
                      <Radio value="female">Female</Radio>
                      <Radio value="other">Other</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>

                <Col xs={24} sm={24}>
                  <Form.Item
                    label="About you :"
                    name="about"
                    rules={[
                      { required: true, message: 'Please input about you' },
                    ]}
                  >
                    <Input placeholder='Give a small description about yourself' />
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
                    <Checkbox >I agree to the <Link>Terms & Condition</Link></Checkbox>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading}  >
                  Sign Up
                </Button>
              </Form.Item>
            </Form>
          </div>
        </div>



      </div>

    </>
  );
};

export default GuideSignUp;
