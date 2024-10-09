import React from 'react';
import { Form, Input, Button, Checkbox, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for navigation
import axios from 'axios';
import Lottie from 'lottie-react';
import HeadAnim from '../../../assests/HeadAnimation.json';
import './Login.css';
import { useAuth } from '../../../AuthContext';
import { FaRotateLeft } from 'react-icons/fa6';


const Login = () => {
  const { authenticated, userRole, login, logout } = useAuth();
  const navigate = useNavigate();

  const handlesignupnavigation = () => {
    navigate('/signup');
  }
  const handleSubmit = async (values) => {
    try {
      const response = await axios.post('http://localhost:5000/login', {
        username: values.username,
        password: values.password,
      }, {
        withCredentials: true, // Include this option to allow cookies
      });

      // console.log(response);

      // if (response.status === 200) {
      // const jwtToken = response.data.token;
      // console.log('JWT Token:', jwtToken);

      // const { username, roles, email, token } = response.data;
      const { role, userId } = response.data.user;
      // console.log(response.data)

      const roles = role === 'Guide' ? 'Guide' : 'Student';

      //  login({ username, role, email, token });
      const userData = response.data.user;
      const token = response.data.token
      // console.log(userData)

      login(userData, token);
      // console.log('Login successful with id:', userId);


      if (roles === "Guide") {
        try {

          const checkResponse = await axios.get(`http://localhost:5000/${userId}/guide`);
          console.log(checkResponse.data)
          const number = checkResponse.data[0].number
          if (checkResponse.status === 200) {
            if (number != null) {
              navigate(`/${userId}/mentorprofile`);
            }
            else {
              navigate(`/signup/guide/${userId}`);
            }
            // 
          } else {

            navigate(`/login`);
          }
        } catch (error) {
          console.error('Error checking email:', error);
        }
      } else if (roles === "Student") {
        try {

          const checkResponse = await axios.get(`http://localhost:5000/${userId}/student`);
          console.log(checkResponse.data[0])
const number = checkResponse.data[0].number
          if (checkResponse.status === 200) {
            
            if (number != null) {
              navigate(`/${userId}/studentdashboard`);
            }
            else {
              navigate(`/signup/student/${userId}`);
            }
            //
          } else {

            navigate('/login');
          }
        } catch (error) {
          message.error(error)
          console.error('Error checking email:', error);
        }
      }
      // }
    } catch (error) {
      message.error([error.message])
      console.error('Authentication error:', error);
    }
  };


  const inputStyle = {
    borderColor: '#D1AEF9',
    color: '#8230C6',
    backgroundColor: '#f0f2f5',
  };

  return (
    <>
      <div className="form-main-login">
        <div className='login-form-inside-main'>
          <div className="form-lefttt">
            <div className="anim-div">
              <Lottie animationData={HeadAnim} />
            </div>
          </div>

          <div className="form-righttt">
            <div className="form-content">
              <h3 className="login_h1">Login</h3>
              <Form onFinish={handleSubmit}>

                <Form.Item
                  className='input-field'
                  hasFeedback
                  name="username"
                  validateTrigger="onBlur"
                  rules={[
                    {
                      required: true,
                      type: 'username',
                      message: 'Please input your Username!',
                    },
                  ]}
                >
                  <Input
                    size='large'
                    prefix={<UserOutlined className="site-form-item-icon" />}
                    placeholder="Username"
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
                    size='large'
                    prefix={<LockOutlined className="site-form-item-icon" />}
                    type="password"
                    placeholder="Password"
                    style={inputStyle}
                  />
                </Form.Item>

                <Form.Item>
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox className='remember' style={{ color: '#8230C6', fontWeight: '500' }}>Remember me</Checkbox>
                  </Form.Item>
                  {/* <a className="login-form-forgot" href="">
                  Forgot password ?
                </a> */}
                </Form.Item>

                <Form.Item>
                  <div className="login_set">
                    <Button type="primary" htmlType="submit" className="login-form-button">
                      Log in
                    </Button>
                  </div>
                </Form.Item>
                <div className="last_option">
                  <span onClick={handlesignupnavigation}>
                    or  &nbsp;<a href="/signup" className='register-link'> Sign up</a>
                  </span>
                </div>
              </Form>
            </div>
          </div>
        </div></div>
    </>
  )
}

export default Login;