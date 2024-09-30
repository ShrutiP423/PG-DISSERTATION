import React from 'react';
import { Link, useParams } from 'react-router-dom';
import './chat.css'; // Make sure this path matches where you save the CSS file

function ContactSidebar() {
    const { senderid } = useParams();

    return (
        <div className='sidebar-container'>
            <div className='sidebar-item'></div>
            <Link to={`/${senderid}/contacts`}>
                <div className='sidebar-item'>
                    <span>Contacts</span>
                </div>
            </Link>
            <Link to={`/${senderid}/contacts/addcontact`}>
                <div className='sidebar-item'>
                    <span>Add Contact</span>
                </div>
            </Link>
        </div>
    );
}

export default ContactSidebar;
