import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './chat.css'; // Import the CSS file
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { useAuth } from '../../AuthContext';

const MyGuideContacts = (props) => {
    const { userId } = useParams();
    const [unseenCounts, setUnseenCounts] = useState([]);
    const [message, setMessage] = useState([])
    const [contacts, setContacts] = useState([]);
    const { type } = props;
    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    
    useEffect(() => {
        fetchContacts();
        getCount();
        // getUnseenMessage()
    }, [userId]);

    const fetchContacts = async () => {
        try {
            console.log(type)
            if (type === 'Guide') {
                const res = await axios.get(`http://localhost:5000/show/guides`);
                let guideContact = res.data
                guideContact = guideContact.filter(guide => guide.userId !== userId);
                setContacts(guideContact)
            }
            else {
                const dissertationRes = await axios.get(`http://localhost:5000/guideId/${userId}/dissertations`);
                const dissertationData = dissertationRes.data

                const studentDetailsPromises = dissertationData.map(async (dissertation) => {
                    // Assuming each dissertation object has a property called `studentId`
                    return await axios.get(`http://localhost:5000/${dissertation.studentId}`);
                });

                // Wait for all promises to resolve
                const studentDetailsArray = await Promise.all(studentDetailsPromises);

                // Extract the data from the resolved promises
                const studentDetails = studentDetailsArray.map(studentRes => studentRes.data[0]);

                console.log(studentDetails);
                setContacts(studentDetails)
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
            const countMap = counts.reduce((acc, { senderId, count, latestMessage, latestTimestamp }) => {
                acc[senderId] = { count, latestMessage, latestTimestamp };
                return acc;
            }, {});
            setUnseenCounts(countMap);
        } catch (error) {
            console.error("Error fetching messages:", error);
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
                        <li className="breadcrumb-item" aria-current="page"><Link to={`/${userId}/mentorprofile/chats`}>Chats</Link></li>
                        <li className="breadcrumb-item active" aria-current="page">{type}</li>
                    </ol>
                </nav>
            </div>
            <div className='contacts-container'>
                {contacts.map((contact) => (
                    <Link to={`${contact.userId}`} key={contact.userId} onClick={() => handleSeen(contact.userId)}>
                        <div className='contact-item'>
                            <AdvancedImage cldImg={cld
                                .image(`${contact.image}`)
                                .format('auto')
                                .quality('auto')
                                .resize(auto().gravity(autoGravity()).width(100).height(100))
                                .roundCorners(byRadius(2000))} id='navbar-profile' className='contact-avatar'/>
                            <div className='contact-info'>
                                <div className='contact-header'>
                                    <span id='chat-contact-head'>{contact.name}</span>
                                    <span id='chat-contact-msg'>{unseenCounts[contact.userId]?.latestMessage}</span>
                                </div>
                            </div>
                            <div className='chat-contact-date'>
                                <div className='contact-span'>
                                    {unseenCounts[contact.userId]?.latestTimestamp && (
                                        <span id='contact-time'>{formatTimestamp(unseenCounts[contact.userId].latestTimestamp)}</span>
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
                ))}
                <span><i className=''></i></span>
            </div></div>
    );
}
export default MyGuideContacts;