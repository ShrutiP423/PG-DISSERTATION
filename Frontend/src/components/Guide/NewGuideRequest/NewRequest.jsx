import React from 'react';
import './NewGuideRequest.css';
import { Link } from 'react-router-dom';

const NewRequest = () => {
    const requests = [
        { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
        { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
        { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
        { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
        { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
        { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
       
    ];
    return (
        <div className='new_request'>
            <h2>New Student Requests</h2>
            <div className="new_request_container">
            {requests.map((request,index)=>(
                <div key={index} className="new_request_card">
                       <div class="new_request_profile-picture">
                            <img src="https://thepracticaldev.s3.amazonaws.com/i/sldkglekmnqc4outtfqd.jpg" />
                        </div>
                        <div class="new_request_user-details">
                            <h2>{request.name}</h2>
                            <p>{request.thesis}</p>
                            <p><Link>Open file</Link></p>
                        </div>
                        <div class="new_request-request-actions">
                            <button class="button button-primary">Accept</button>
                            <button class="button button-secondary">Decline</button>
                        </div>
                   
                </div>
                 ))}
            </div>
        </div>
    );
}

export default NewRequest;
