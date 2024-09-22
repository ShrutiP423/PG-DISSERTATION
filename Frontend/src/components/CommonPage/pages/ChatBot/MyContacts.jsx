import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './chat.css'; // Import the CSS file

const MyContacts=()=> {
    const { userId } = useParams();
    const [contacts, setContacts] = useState([]);
    const userRole ="Student"
    // const [contacts, setContacts] = useState([]);
    // const contacts = [
    //     {
    //         id: 1,
    //         userid: 'user123',
    //         receiverid: 'receiver456',
    //         name: 'John Doe',
    //         contact: '+1 (555) 123-4567',
    //         avatarUrl: 'https://via.placeholder.com/50', // Placeholder image URL
    //     },
    //     {
    //         id: 2,
    //         userid: 'user123',
    //         receiverid: 'receiver789',
    //         name: 'Jane Smith',
    //         contact: '+1 (555) 987-6543',
    //         avatarUrl: 'https://via.placeholder.com/50',
    //     },
    //     {
    //         id: 3,
    //         userid: 'user123',
    //         receiverid: 'receiver101',
    //         name: 'Alice Johnson',
    //         contact: '+1 (555) 101-2020',
    //         avatarUrl: 'https://via.placeholder.com/50',
    //     },
    //     {
    //         id: 4,
    //         userid: 'user123',
    //         receiverid: 'receiver102',
    //         name: 'Bob Brown',
    //         contact: '+1 (555) 303-4040',
    //         avatarUrl: 'https://via.placeholder.com/50',
    //     },
    //     {
    //         id: 5,
    //         userid: 'user123',
    //         receiverid: 'receiver103',
    //         name: 'Charlie Davis',
    //         contact: '+1 (555) 505-6060',
    //         avatarUrl: 'https://via.placeholder.com/50',
    //     },
    // ];


    const fetchContacts = async () => {
        try {
            if (userRole == 'Student') {
                const res = await axios.get(`http://localhost:5000/${userId}`);
                const studentData = res.data;
                console.log('stud',studentData)
                const guideRes = await axios.get(`http://localhost:5000/guides/${studentData[0].departmentId}`)
                const contactData = guideRes.data
                setContacts(contactData);
                console.log('cont',contactData)
            }
        } catch (error) {
            console.error(error.message);
        }
    };

    useEffect(() => {
        fetchContacts();
    }, [userId]);

    return (
        <div className="common-pg-contents">
            <div className="common-pg-dashboard-nav">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                        <Link to={`/${userId}/studentguide`}>Dissertation</Link>
                        </li>
                        <li className="breadcrumb-item active" aria-current="page"><Link to={`/${userId}/studentguide/chats`}>Chats</Link></li>
                    </ol>
                </nav>
            </div>
            <div className='contacts-container'>
                {userRole == 'Student' ? (
                    contacts.map((contact) => (
                        <Link to={`${contact.userId}`} key={contact.userId}>
                            <div className='contact-item'>
                                <img src={contact.image} alt="" className='contact-avatar' />
                                <span className='contact-info'>
                                    <div className='contact-header'>
                                        <h1>{contact.name}</h1>
                                        <span className='contact-number'>{contact.department}</span>
                                    </div>
                                </span>
                            </div>
                        </Link>
                    ))) : (
                    <>
                        <Link to={`guide/guides`}>
                            <div className='contact-item'>
                                Guides
                            </div></Link>
                        <Link to={`student/students`}>
                            <div className='contact-item'>Students</div>
                        </Link>
                   </> )}
                <span><i className=''></i></span>
            </div></div>
    );
}

export default MyContacts;