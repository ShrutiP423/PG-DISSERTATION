import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { IoIosDoneAll, IoMdDoneAll } from 'react-icons/io';
import axios from 'axios';
import './chat.css'; // Import the CSS file
import { message } from 'antd';
import { useAuth } from '../../AuthContext';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";

const MyContacts = () => {
    const { userId } = useParams();
    const { userRole } = useAuth();
    const [contacts, setContacts] = useState([]);
    const [unseenCounts, setUnseenCounts] = useState([]);
    const [messages, setMessages] = useState([]);
    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    useEffect(() => {
        fetchContacts();
        getCount();
        fetchLatestMsg()
    }, [userId]);

    const fetchContacts = async () => {
        try {
            if (userRole == 'Student') {
                const res = await axios.get(`http://localhost:5000/${userId}`);
                const studentData = res.data;
                // console.log('stud', studentData)

                const guideRes = await axios.get(`http://localhost:5000/guides/${studentData[0].departmentId}`)
                const contactData = guideRes.data

                setContacts(contactData);
                // console.log('cont', contactData)
            }
        } catch (error) {
            console.error(error.message);
        }
    };

    const getCount = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/${userId}/msg-count`);
            if (res.status !== 200) {
                throw new Error(res.statusText);
            }
            const counts = res.data

            const unseenCountsMap = counts.reduce((acc, item) => {
                const { senderId, count } = item; // Destructure only senderId and unseenCount

                // Populate the accumulator with senderId as the key
                acc[senderId] = {
                    count, // Store the unseen count
                };

                return acc;
            }, {});

            console.log('unseenCountsMap', unseenCountsMap);

            // Update state securely
            setUnseenCounts(unseenCountsMap);


        } catch (error) {
            console.error("Error fetching messages:", error);
        }
    }

    const fetchLatestMsg = async () => {
        try {
            const latestmsg = await axios.get(`http://localhost:5000/${userId}/latest-msg`)
            const msg = latestmsg.data

            const latestmsgMap = msg.reduce((acc, item) => {
                const { senderId, timestamp, message, seen, contactId } = item; // Destructure only senderId and unseenCount

                // Populate the accumulator with senderId as the key
                acc[contactId] = {
                    senderId,
                    message,
                    timestamp,
                    seen // Store the unseen count
                };

                return acc;
            }, {});
            // Update state securely
            setMessages(latestmsgMap);
        } catch (error) {

        }
    }

    const handleSeen = async (recieverId) => {
        try {
            // if (unseenCounts[recieverId] > 0) {
            const res = await axios.put(`http://localhost:5000/${userId}/${recieverId}/seen`)
            //} 
            if (res.status !== 200) {
                throw new Error(res.statusText);
            }
        } catch (error) {
            message.error(error)
        }
    }

    const formatTimestamp = (timestamp) => {
        const messageDate = new Date(timestamp);
        const now = new Date();
        const timeDifference = now - messageDate; // Difference in milliseconds

        // Check if the message is within the last 24 hours
        if (timeDifference < 24 * 60 * 60 * 1000) { // 24 hours in milliseconds
            return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); // E.g., "14:30"
        } else if (timeDifference < 48 * 60 * 60 * 1000) { // 48 hours in milliseconds
            return "Yesterday";
        } else {
            return messageDate.toLocaleDateString(); // Format: "MM/DD/YYYY" or as per local settings
        }
    };


    return (
        <div className="common-pg-contents">
            <div className="common-pg-dashboard-nav">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item active" aria-current="page"><Link to={`/${userId}/chats`}>Chats</Link></li>
                    </ol>
                </nav>
            </div>
            <div className='contacts-container'>
                {userRole == 'Student' ? (
                    contacts.map((contact) => (
                        <Link to={`${contact.userId}`} key={contact.userId} onClick={() => handleSeen(contact.userId)}>
                            <div className='contact-item'>
                                <AdvancedImage cldImg={cld
                                    .image(`${contact.image}`)
                                    .format('auto')
                                    .quality('auto')
                                    .resize(auto().gravity(autoGravity()).width(100).height(100))
                                    .roundCorners(byRadius(2000))} id='navbar-profile' className='contact-avatar' />
                                <div className='contact-info'>
                                    <div className='contact-header'>
                                        <span id='chat-contact-head'>{contact.name}</span>
                                        {messages[contact.userId] && (
                                            <div>

                                                {messages[contact.userId].senderId && messages[contact.userId].senderId === userId && (
                                                    <IoIosDoneAll className={messages[contact.userId].seen === 0 ? 'message-unread' : 'message-read'} />
                                                )}


                                                <span id='chat-contact-msg'>{messages[contact.userId]?.message}</span>
                                            </div>
                                        )}



                                    </div>
                                </div>
                                <div className='chat-contact-date'>
                                    <div className='contact-span'>
                                        {messages[contact.userId]?.timestamp && (
                                            <span id='contact-time'>{formatTimestamp(messages[contact.userId].timestamp)}</span>
                                        )}
                                        {unseenCounts[contact.userId]?.count > 0 ? (

                                            <span className='contact-number'>
                                                {unseenCounts[contact.userId]?.count}
                                            </span>) : (
                                            <span></span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))
                ) : (
                    <>
                        <Link to={`guide/guides`}>
                            <div className='contact-item'>
                                Guides
                            </div></Link>
                        <Link to={`student/students`}>
                            <div className='contact-item'>Students</div>
                        </Link>
                    </>)}
                <span><i className=''></i></span>
            </div></div>
    );
}

export default MyContacts;