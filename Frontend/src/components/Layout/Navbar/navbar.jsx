import React, { useState, useEffect } from 'react';
import './navbar.css';
import axios from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../AuthContext';
import ThesisHub_logo from '../../../assests/T.png'
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { IoIosNotifications } from 'react-icons/io';
import io from 'socket.io-client';
import { message } from 'antd';
// Connect to Socket.IO on the backend (port 3000)
let socket

const Navbar = () => {
    const { authenticated, userRole, login, logout, useremail, token, userId } = useAuth();
    const [image, setImage] = useState()
    const [menuVisible, setMenuVisible] = useState(false);
    const [searchDropdownVisible, setSearchDropdownVisible] = useState(false);
    const [accountDropdownVisible, setAccountDropdownVisible] = useState(false);
    const [notificationDropdown, setNotificationDropdown] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [read, setRead] = useState();
    const navigate = useNavigate();
    const ENDPOINT = 'http://localhost:5000'

    useEffect(() => {
        if (!userId) {
            console.error('User ID is missing');
            return;
        }
        const fetchData = async () => {
            try {
                let response;
                response = await axios.get(`http://localhost:5000/${userId}`);
                if (response && response.data.length > 0) {
                    setImage(response.data[0].image);
                } else {
                    console.log("No data found");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                // setLoading(false);
            }
        };

        fetchData();

        const fetchDeadlines = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/${userId}/task-deadline`);
                setNotifications(response.data);
            } catch (error) {
                console.error('Error fetching deadlines:', error.message);
            }
        };

        // Fetch notifications on load
        fetchDeadlines();

        // Poll every hour for updates
        const interval = setInterval(fetchDeadlines, 60 * 60 * 1000);

        // Cleanup on unmount
        return () => clearInterval(interval);
    }, [userId]);


    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    const img = cld
        .image(`${image}`)
        .format('auto')
        .quality('auto')
        .resize(auto().gravity(autoGravity()).width(150).height(150))
        .roundCorners(byRadius(2000));

    const toggleMenu = () => {
        setSearchDropdownVisible(false);
        setAccountDropdownVisible(false);
        setMenuVisible(!menuVisible);
    };

    const toggleDropdown = (dropdown, setDropdown) => {
        setMenuVisible(false);
        setSearchDropdownVisible(false);
        setAccountDropdownVisible(false);
        setDropdown(!dropdown);
    };

    const handleProfileHover = () => {
        setAccountDropdownVisible(true);
    };

    const handleProfileMouseLeave = () => {
        // Adding a brief delay before hiding the dropdown
        setTimeout(() => {
            setAccountDropdownVisible(false);
        }, 5000); // Adjust the delay time as needed
    };

    useEffect(() => {
        socket = io(ENDPOINT);

        // Join the user's notification room
        socket.emit('join', userId);

        // Fetch notifications from the server
        const fetchNoti = async () => {
            try {
                const response = await axios.get(
                    `http://localhost:5000/${userId}/get-notifications`
                );
                if (response.status === 200) {
                    setNotifications(response.data);
                }
            } catch (error) {
                console.error(error);
            }
        };
        fetchNoti();

        // Listen for new notifications
        socket.on('new-notification', (notification) => {
            setNotifications((prev) => [notification, ...prev]);
        });

        return () => {
            socket.disconnect();
        };
    }, [userId]);

    const markAsRead = (id) => {
        axios
            .put(`http://localhost:5000/${userId}/notifications/${id}`)
            .then(() => {
                setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
                );
            })
            .catch((error) => console.error(error));
    };

    const handleLogout = async () => {
        try {
            // Call logout API here using Axios
            const response = await axios.post(
                'http://localhost:5000/logout',

            );

            if (response.status === 200) {
                // Log()out successful
                navigate('/');
                logout();
            } else {
                // Handle logout error
                message.error({content: 'Logout failed', duration: 3})
                console.error('Logout failed:', response.statusText);
                // Optionally, you can display an error message to the user
            }
        } catch (error) {
            console.error('Logout failed:', error.message);
            // Optionally, you can display an error message to the user
        }
    };

    return (
        <header className="header_main">
            <nav className="navbar_main">
                <div className="navbar_data">
                    <div id="navbar_toggle" onClick={toggleMenu}>
                        <span className="material-symbols-rounded navbar_toggle_menu"> menu </span>
                        <i className="material-symbols-rounded navbar_toggle_close"> close </i>
                    </div>
                    <a href="/" className="navbar_logo">
                        <img src={ThesisHub_logo} alt="" width={100} height={70} />
                    </a>
                </div>

                <div className={`navbar_menu ${menuVisible ? 'show-menu' : ''}`}>
                    <ul className="navbar_list">
                        <li className="dropdown__item">

                            {userRole === 'Guide' ? (
                                <Link to={`${userId}/mentorprofile/topics`}>
                                    <span className="nav__link dropdown__button">   Trending Topics </span></Link>
                            ) : (
                                <Link to={`${userId}/studentdashboard/topics`}>
                                    <span className="nav__link dropdown__button">  Trending Topics   </span></Link>
                            )}

                        </li>
                        <li className="dropdown__item">
                            {userRole === 'Guide' ? (
                                <Link to={`${userId}/mentorprofile/past-dissertations`}>
                                    <span className="nav__link dropdown__button"> Pastworks </span></Link>
                            ) : (
                                <Link to={`${userId}/studentdashboard/past-dissertations`}>
                                    <span className="nav__link dropdown__button">Pastworks   </span></Link>
                            )}


                        </li>
                        <li className="dropdown__item">
                            {userRole === 'Student' ? (
                                <Link to={`${userId}/studentdashboard/requestguidepage`}><span className="nav__link dropdown__button">
                                    Experts
                                </span></Link>
                            ) : (
                                <Link to={`${userId}/mentorprofile/requestguidepage`}><span className="nav__link dropdown__button">
                                    Experts
                                </span></Link>
                            )}

                        </li>
                        <li className="dropdown__item">
                            {userRole === 'Guide' ? (
                                <Link to={`${userId}/mentorprofile/templates`} ><span className="nav__link dropdown__button">
                                    Templates
                                    {/* <span className="material-symbols-rounded dropdown__arrow"> expand_more </span> */}
                                </span></Link>
                            ) : (
                                <Link to={`${userId}/studentdashboard/templates`}><span className="nav__link dropdown__button">
                                    Templates
                                    {/* <span className="material-symbols-rounded dropdown__arrow"> expand_more </span> */}
                                </span></Link>
                            )}


                            {/* <div className="dropdown__container">
                                <div className="dropdown__content">
                                    <div className="dropdown__group">
                                        <span className="dropdown__title">About us</span>
    
                                        <ul className="dropdown__list">
                                            <li>
                                                <a href="#" className="dropdown__link">About us</a>
                                            </li>
                                            <li>
                                                <a href="#" className="dropdown__link">Support</a>
                                            </li>
                                            <li>
                                                <a href="#" className="dropdown__link">Contact us</a>
                                            </li>
                                        </ul>
                                    </div>
    
                                    <div className="dropdown__group">
                                        <span className="dropdown__title">Safety and quality</span>
    
                                        <ul className="dropdown__list">
                                            <li>
                                                <a href="#" className="dropdown__link">Cookie settings</a>
                                            </li>
                                            <li>
                                                <a href="#" className="dropdown__link">Privacy Policy</a>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div> */}
                        </li>
                        <li className="dropdown__item">
                            {userRole === 'Student' ? (
                                <Link to={`${userId}/studentdashboard/books`}><span className="nav__link dropdown__button">
                                    Books
                                </span></Link>
                            ) : (
                                <Link to={`${userId}/mentorprofile/books`}><span className="nav__link dropdown__button">
                                    Books
                                </span></Link>
                            )}

                        </li>
                    </ul>
                </div>

                <section id="navbar_profile">

                    {notifications && <div id='navbar_notification' >
                        <div id='navbar_notification_icon' className='navbar_profile_child_title' onClick={() => toggleDropdown(notificationDropdown, setNotificationDropdown)}>
                            <span className='fas fa-bell fa-xl'></span>
                            <span className="badge rounded-pill badge-notification bg-danger">{notifications.length}</span>
                        </div>
                        <div id='navbar_notification_dropdown' className={`${notificationDropdown ? 'visible_dropdown' : 'hide_dropdown'}`}>
                            {notifications.map(notification => (
                                <> {<Link to={`${notification.link}`} id="navbar_account_dropdown_login" className="dropList" onClick={() => markAsRead(notification.id, notification)}><div>
                                    <span>{notification.userId}: </span>
                                    <span>{notification.type}</span>
                                    <p>{notification.msg}</p>
                                </div></Link>}</>

                            ))}


                        </div>
                    </div>}
                    {userId ? (
                        <div id="navbar_profile_account" className="navbar_profile_child">
                            <div id="navbar_account_icon" className="navbar_profile_child_title" onMouseEnter={handleProfileHover} onMouseLeave={handleProfileMouseLeave} >
                                <AdvancedImage cldImg={img} id="navbar-profile" />
                            </div>
                            <div id="navbar_account_dropdown" className={`${accountDropdownVisible ? 'visible_dropdown' : 'hide_dropdown'}`}>
                                <Link to="/profile" id="navbar_account_dropdown_profile" className="dropList">Profile</Link>
                                {userRole === 'Guide' ? (
                                    <Link to={`/${userId}/mentorprofile`} id="navbar_account_dropdown_dashboard" className="dropList">Dashboard</Link>

                                ) : (
                                    <Link to={`/${userId}/studentdashboard`} id="navbar_account_dropdown_dashboard" className="dropList">Dashboard</Link>

                                )}
                                <span onClick={handleLogout} id="navbar_account_dropdown_logout" className="dropList">Logout</span>
                            </div>
                        </div>
                    ) : (
                        <div id="navbar_profile_account" className="navbar_profile_child">
                            <div id="navbar_account_icon" className="navbar_profile_child_title" onMouseEnter={handleProfileHover} onMouseLeave={handleProfileMouseLeave} >
                                <span className="material-symbols-rounded navbar_profile_icons"> person </span>
                                <span className="navbar_profile_name">Profile</span>
                            </div>
                            <div id="navbar_account_dropdown" className={`${accountDropdownVisible ? 'visible_dropdown' : 'hide_dropdown'}`}>
                                <Link to="/login" id="navbar_account_dropdown_login" className="dropList">LOGIN</Link>
                                <Link to="/signup" id="navbar_account_dropdown_signup" className="dropList">SIGNUP</Link>
                                <Link to={`/login`} id="navbar_account_dropdown_dashboard" className="dropList">Dashboard</Link>
                                <span onClick={handleLogout} id="navbar_account_dropdown_logout" className="dropList">Logout</span>
                            </div>
                        </div>
                    )}


                </section>
            </nav>
        </header>
    );
};

export default Navbar;

