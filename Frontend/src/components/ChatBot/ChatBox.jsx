import React, { useState, useEffect } from 'react'
import './chat.css'
import moment from 'moment';
import { Link, useParams, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../AuthContext';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { IoIosDoneAll } from 'react-icons/io';
import io from 'socket.io-client';

// Connect to Socket.IO on the backend (port 3000)
let socket

function ChatBox(props) {
    const { receiverId } = useParams();
    const [formData, setFormData] = useState({ message: '' })
    const [messages, setMessages] = useState([]);
    const { userId, userRole } = useAuth();
    const [receiver, setReceiver] = useState([])
    const [onlineUsers, setOnlineUsers] = useState([]);
    const { type } = props;
    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });
    const ENDPOINT = 'http://localhost:5000'
    let lastDisplayedDate = null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const formatTimestamp = (timestamp) => {
        const messageDate = moment(timestamp).startOf('day');
        const today = moment().startOf('day');
        const yesterday = moment().subtract(1, 'days').startOf('day');

        if (messageDate.isSame(today, 'day')) {
            return 'Today'; // Format to display time if sent today
        } else if (messageDate.isSame(yesterday, 'day')) {
            return 'Yesterday';
        } else {
            return messageDate.format('MMM DD, YYYY'); // Format to display date if older than yesterday
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };


    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const { message } = formData
            // await axios.post(`http://localhost:5000/sendMsg/${userId}/${receiverId}`, { message })
            socket.emit('sendMessage', { senderId: userId, receiverId, message });
            setFormData({ message: '' })
            getMessage() 

        } catch (error) {
            console.error(error.message)
        }
    }

    const getMessage = async () => {
        try {
            const detailRes = await axios.get(`http://localhost:5000/${receiverId}`)
            setReceiver(detailRes.data[0])
            const res = await axios.get(`http://localhost:5000/getMsg/${receiverId}/${userId}`);
            if (res.status !== 200) {
                throw new Error(res.statusText);
            }
            const data = res.data;
            console.log(res.data)
            setMessages(data);
        } catch (error) {
            console.error("Error fetching messages:", error);
        }
    }

    useEffect(() => {
        getMessage();
    }, [userId, receiverId]);

    useEffect(() => {
        // Initialize Socket.IO connection
        socket = io(ENDPOINT);

        // Emit the user connection to the server
        socket.emit("userConnected", { userId, receiverId });

        // Listen for new messages
        socket.on("newMessage", (newMessage) => {
            setMessages((prevMessages) => [...prevMessages, newMessage]);
        });

        // Listen for seen message updates
        socket.on("messageSeen", ({ receiverId, seen }) => {
            setMessages((prevMessages) =>
                prevMessages.map((msg) =>
                    msg.receiverId === receiverId ? { ...msg, seen } : msg
                )
            );
        });

        // Listen for receiver status updates (online/offline)
        socket.on("receiverStatus", ({ receiverId, status }) => {
            // Handle online/offline status
            // You might want to set this in your state if needed
            setOnlineUsers(status)
            console.log(`Receiver ${receiverId} is ${status}`);
        });

        // Cleanup on component unmount
        return () => {
            socket.disconnect();
        };
    }, [userId, receiverId]);


    return (
        <div className='common-pg-contents'>
            <div className="common-pg-dashboard-nav">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        {userRole === 'Student' ? (
                            <>
                                <li className="breadcrumb-item" aria-current="page">
                                    <Link to={`/${userId}/studentdashboard/chats`}>Chats</Link>
                                </li>
                                <li className="breadcrumb-item active" aria-current="page">{receiver.name}</li>
                            </>) : (
                            <>
                                <li className="breadcrumb-item" aria-current="page">
                                    <Link to={`/${userId}/mentorprofile/chats`}>Chats</Link>
                                </li>
                                <li className="breadcrumb-item" aria-current="page">
                                    {type === 'Guide' ? (
                                        <Link to={`/${userId}/mentorprofile/chats/guide/guides`}>{type}</Link>
                                    ) : (
                                        <Link to={`/${userId}/mentorprofile/chats/student/students`}>{type}</Link>
                                    )}

                                </li>
                                <li className="breadcrumb-item active" aria-current="page">{receiver.name}</li>
                            </>
                        )}

                    </ol>
                </nav>
            </div>
            <div className="common-pg-main-chat-container">
                <div className='chatbox-container'>
                    <div className='chatbox-header'>
                        {receiver ? (<>
                            <AdvancedImage cldImg={cld
                                .image(`${receiver.image}`)
                                .format('auto')
                                .quality('auto')
                                .resize(auto().gravity(autoGravity()).width(100).height(100))
                                .roundCorners(byRadius(2000))} id='navbar-profile' />
                            <span className='contact-info'>
                                <div className='contact-header'>
                                    <h5>{receiver.name}</h5>   
                                    <sup style={{width: 'fit-content'}}>{onlineUsers === 'online' ? (<span style={{ minWidth: '1rem', minHeight: '1rem', background: 'green', display: 'block', borderRadius: '100%' }}></span>) : (<span style={{ minWidth: '1rem', minHeight: '1rem', background: 'red', display: 'block', borderRadius: '100%' }}></span>)}</sup>
                                </div>
                            </span>
                        </>
                        ) : null
                        }
                    </div>

                    <div className='chatbox-messages'>
                        {messages.length > 0 ? (
                            messages.map((message, index) => {
                                const messageDate = moment(message.timestamp).startOf('day').format('YYYY-MM-DD');
                                const displayDate = lastDisplayedDate !== messageDate;

                                // Update the last displayed date
                                if (displayDate) {
                                    lastDisplayedDate = messageDate;
                                }
                                return (
                                    <React.Fragment key={message.id}>
                                        {displayDate && (
                                            <p className='timestamp'>
                                                {formatTimestamp(message.timestamp)}
                                            </p>
                                        )}
                                        {message.senderId === userId ? (
                                            <div className='message-sent'>
                                                <p className='message-content sent'>
                                                    <span className='message-text' dangerouslySetInnerHTML={{ __html: message.message }} />
                                                    {/* <span className='message-text'>{message.message}</span> */}
                                                    <sub className='message-time'>{message.timestamp ? (formatTime(message.timestamp)) : (formatTime(new Date()))}</sub>
                                                    <IoIosDoneAll className={message.seen === 0 ? 'message-unread' : 'message-read'} />
                                                </p>
                                            </div>
                                        ) : (
                                            <div className='message-received'>
                                                <p className='message-content received'>
                                                    <span className='message-text' dangerouslySetInnerHTML={{ __html: message.message }} />
                                                    {/* <span className='message-text'>{message.message}</span> */}
                                                    <sub className='message-time'>{message.timestamp ? (formatTime(message.timestamp)) : (formatTime(new Date()))}</sub>
                                                </p>
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })
                        ) : (
                            <p className='no-messages'>No messages yet</p>
                        )}
                    </div>

                    <div className='chatbox-input'>
                        <form onSubmit={handleSubmit} className='chat-input-form'>
                            <input
                                className='chat-input-field'
                                type="text"
                                name='message'
                                placeholder='Type a message'
                                value={formData.message}
                                onChange={handleChange}
                            />
                            <button type='submit' className='chat-send-button'>Send</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChatBox
