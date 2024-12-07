
// MainSignUp.js
import React, { useState } from 'react';
import { Button, Checkbox, Form, Input, Radio, message } from 'antd';
import Lottie from 'lottie-react';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import HeadAnim from '../../../assests/HeadAnimation.json';
import './MainSignUp.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
const MainSignUp = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [role, setRole] = useState('Student'); // Default role is student

  const inputStyle = {
    borderColor: '#D1AEF9',
    color: '#8230C6',
    backgroundColor: '#f0f2f5',
  };

  const handleSignUp = async (values) => {
    try {
      const reg_pwd = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$^&*()_-]).{8,}$/;

      if (!reg_pwd.test(values.password)) {
        console.error('Password should contain at least 8 characters including one lowercase letter, one uppercase letter, one digit, and one special character.');
        message.error({content:'Password should contain at least 8 characters including one lowercase letter, one uppercase letter, one digit, and one special character.', duration: 3});
        return;
      }

      if (values.password !== values.confirmPassword) {
        console.error('Password and confirm password do not match.');
        message.error({content:'Password and confirm password do not match.', duration: 3});
        return;
      }

      const response = await axios.post('http://localhost:5000/signup', {
        username: values.username,
        email: values.email,
        password: values.password,
        roles: role,
      }, {
        withCredentials: true, // Include this option to allow cookies
      });

      if (response.status === 200) {
        console.log('User signed up successfully');
        // console.log(response.data)
        if (role.match('Guide')) {
          // navigate(`/signup/guide/${response.data.userId}`);
          navigate('/login')
        } else {
          // navigate(`/signup/student/${response.data.userId}`);
          navigate('/login')
        }
      } else {
        console.log('Unexpected error status:', response.status);
        message.error({content:'Unexpected error occurred. Please try again.', duration: 3});
      }

      // console.log('Response data:', response.data);

    } catch (error) {
      if (error.response) {
        console.error('Server responded with error:', error.response.data.message);
        message.error({content: 'An unexpected error occurred. Please try again.', duration:3});
      } else if (error.request) {
        console.error('No response received:', error.request);
        message.error({content: 'No response received from server. Please try again.', duration: 3});
      } else {
        console.error('Error setting up request:', error.message);
        message.error({content: 'An unexpected error occurred. Please try again.', duration: 3});
      }

    }
  };

  return (
    <div className="form-main-signup">
      <div className="form-right">
        <div className="signup-form-content">
          <h3>Sign Up</h3>
          <Form form={form} onFinish={handleSignUp}>

            <Form.Item
              className='input-field'
              hasFeedback
              name="username"
              validateTrigger="onBlur"
              rules={[
                {
                  required: true,
                  type: 'username',
                  message: 'Please input your username!',
                },
              ]}
            >
              <Input
                size='medium'
                prefix={<UserOutlined className="site-form-item-icon" />}
                placeholder="Username"
                style={inputStyle}
              />
            </Form.Item>

            <Form.Item
              className='input-field'
              hasFeedback
              name="email"
              validateTrigger="onBlur"
              rules={[
                {
                  required: true,
                  type: 'email',
                  message: 'Please input your Email!',
                },
              ]}
            >
              <Input
                size='medium'
                prefix={<UserOutlined className="site-form-item-icon" />}
                placeholder="Email"
                style={inputStyle}
              />
            </Form.Item>

            <Form.Item
              className='input-field'
              hasFeedback
              name="password"
              validateTrigger="onBlur"
              rules={[
                {
                  required: true,
                  message: 'Please input your Password!',
                },
              ]}
            >
              <Input
                size='medium'
                prefix={<LockOutlined className="site-form-item-icon" />}
                type="password"
                placeholder="Password"
                style={inputStyle}
              />
            </Form.Item>

            <Form.Item
              className='input-field'
              hasFeedback
              name="confirmPassword"
              validateTrigger="onBlur"
              rules={[
                {
                  required: true,
                  message: 'Please confirm your Password!',
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords that you entered do not match!'));
                  },
                }),
              ]}
            >
              <Input
                size='medium'
                prefix={<LockOutlined className="site-form-item-icon" />}
                type="password"
                placeholder="Confirm Password"
                style={inputStyle}
              />
            </Form.Item>

            <Form.Item className='input-field'>
              <div className="role-container">
                <div className="role-label" >Role :</div>
                <Radio.Group onChange={(e) => setRole(e.target.value)} value={role}>
                  <Radio className="radio-item" value="Student">Student</Radio>
                  <Radio className="radio-item" value="Guide">Guide</Radio>
                </Radio.Group>
              </div>
            </Form.Item>

            {/* <Form.Item className='signup-remember-me'>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox className='remember' style={{ color: '#8230C6', fontWeight: '500' }}>Remember me</Checkbox>
              </Form.Item>
            </Form.Item> */}

            <Form.Item className='signup-btn'>
              <Button type="primary" htmlType="submit" className="signup-button">
                Sign Up
              </Button>
            </Form.Item>
            {/* <span className='signup-or'>- OR -</span>
            <Form.Item className='signup-btn'>
              <Button type="primary" htmlType="submit" className="google-button">
                Continue with Google
              </Button>
            </Form.Item> */}


          </Form>
        </div>
      </div>
    </div>
  );
};

export default MainSignUp;
