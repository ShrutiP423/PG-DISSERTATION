import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './chat.css'; // Import the CSS file
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import {byRadius} from "@cloudinary/url-gen/actions/roundCorners";

const MyGuideContacts = (props) => {
    const { userId } = useParams();
    const [contacts, setContacts] = useState([]);
    const { type } = props;
    const fetchContacts = async () => {
        try {
            console.log(type)
            if (type === 'Guide') {
                const res = await axios.get(`http://localhost:5000/show/guides`);
                const guideContact = res.data
                setContacts(guideContact)
            }
            else {
                const dissertationRes = await axios.get(`http://localhost:5000/dissertation/guideId/${userId}`);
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

    useEffect(() => {
        fetchContacts();
    }, [userId]);

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    return (
        <div className="common-pg-contents">
            <div className="common-pg-dashboard-nav">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                        <Link to={`/${userId}/studentguide`}>Dissertation</Link>
                        </li>
                        <li className="breadcrumb-item" aria-current="page"><Link to={`/${userId}/studentguide/chats`}>Chats</Link></li>
                        <li className="breadcrumb-item active" aria-current="page">{type}</li>
                    </ol>
                </nav>
            </div>
            <div className='contacts-container'>
                {contacts.map((contact) => (
                    <Link to={`/${userId}/studentguide/chats/${contact.userId}`} key={contact.userId}>
                        <div className='contact-item'>
                            <AdvancedImage cldImg={cld
                                .image(`${contact.image}`)
                                .format('auto')
                                .quality('auto')
                                .resize(auto().gravity(autoGravity()).width(100).height(100))
                                .roundCorners(byRadius(2000))} id='navbar-profile'/>
                            <span className='contact-info'>
                                <div className='contact-header'>
                                    <h1>{contact.name}</h1>
                                    <span className='contact-number'>{contact.department}</span>
                                </div>
                            </span>
                        </div>
                    </Link>
                ))}
                <span><i className=''></i></span>
            </div></div>
    );
}
export default MyGuideContacts;