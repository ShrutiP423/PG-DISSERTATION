import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../CommonCard/Guidecard.css";
import axios from "axios";
import { useAuth } from "../../AuthContext";
import face from './face.jpg';
import GuideProfile from "../Guide/GuideProfile";
import { color } from "@cloudinary/url-gen/qualifiers/background";
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { ClipLoader } from "react-spinners";
import io from 'socket.io-client';

// Connect to Socket.IO on the backend (port 3000)
let socket

const RequestGuide = () => {
    const { userId, userRole } = useAuth();
    const [guides, setGuides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [requestStatus, setRequestStatus] = useState({});
    const [searchTerm, setSearchTerm] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedGuide, setSelectedGuide] = useState(null);
    const [hasAcceptedGuide, setHasAcceptedGuide] = useState(false); // New state
    const ENDPOINT = 'http://localhost:5000'

    const openModal = (guide) => {
        setSelectedGuide(guide);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedGuide(null);
    };

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });
    useEffect(() => {
        const fetchGuides = async () => {
            try {
                let guidesResponse;
                if (userId) {
                    const guides = await axios.get(`http://localhost:5000/${userId}/get/department-guides`);
                    guidesResponse = guides.data
                    console.log(guides.data)
                } else {
                    // Fetching all guides if userId is not present
                    const guides = await axios.get(`http://localhost:5000/show/guides`);
                    guidesResponse = guides.data
                }

                setGuides(guidesResponse);
                console.log(guides)
                setLoading(false);
            } catch (err) {
                console.log(err);
                setLoading(false);
            }
        };

        fetchGuides();
    }, [userId]);

    const handleRequest = async (e, gid) => {
        e.preventDefault();

        if (!userId) {
            alert("Please log in to connect with a guide."); // Show a message if the user is not logged in
            return;
        }

        try {
            // Sending the request to the backend if the user is logged in
            await axios.post(`http://localhost:5000/${userId}/addRequest/${gid}`);
            const studRes = await axios.get(`http://localhost:5000/${userId}`)
            // if (studRes.status === 200) {
            const { name } = studRes.data[0]
            const type = 'request decision'
            const msg = `New update on request from ${name}.`
            const link = `/${gid}/mentorprofile/request`
            const receiver = gid
            socket.emit("notify", {
                userId,
                data: { msg, type, link, receiver },
            });
            // }
            // Update request status to 'requested' for this guide
            setRequestStatus((prevStatus) => ({
                ...prevStatus,
                [gid]: 'requested',
            }));
            console.log("Request Sent");
        } catch (error) {
            console.error("Error while sending request:", error);
        }
    };

    const handleSearch = () => {
        const filteredResults = guides.filter((guide) =>
            (guide.name && guide.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (guide.specialization && guide.specialization.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (guide.qualification && guide.qualification.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        setSearchResults(filteredResults);
    };

    useEffect(() => {
        socket = io(ENDPOINT);
        return () => {
            socket.disconnect();
        };
    }, [userId]);

    const displayGuides = searchResults.length > 0 ? searchResults : guides;

    return (
        <div className="common-pg-contents">
            {loading ? (<>
                <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
                <p>Loading...</p>
            </>) : (<>
                <div className="req-guides">
                    <div className="req-guides-above">
                        <div className="req-guides-head">
                            <h2>Experts</h2>
                        </div>
                        <div className="req-guides-search">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleSearch();
                                }}
                            >
                                <input
                                    type="search"
                                    placeholder="Search by name, speciality, or designation"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="template-search-input req-guides-search"
                                />
                                <button className="template-search-btn" type="submit">
                                    Search
                                </button>
                            </form>
                        </div>
                    </div>
                    <div className="req-guides-below">
                        <div className="top-guides" >
                            <div>
                                <p style={{ color: "white" }}>Work under the guidance of the expert guides of your university.</p>
                            </div>
                            <div className="top-guides-contents">
                                {hasAcceptedGuide ? ( // Check if a guide request has been accepted
                                    <p style={{ color: 'white' }}>Guide has accepted your request.</p>
                                ) : (
                                    displayGuides.map((guide) => (
                                        <div className="top-guides-content expert-main" key={guide.userId}>
                                            <div className="req-guides-img">
                                                <AdvancedImage cldImg={cld
                                                    .image(`${guide.image}`)
                                                    .format('auto')
                                                    .quality('auto')
                                                    .resize(auto().gravity(autoGravity()).width(300).height(300))
                                                    .roundCorners(byRadius(2000))} className='navbar-profile' />
                                            </div>
                                            <div className="req-guides-details">
                                                <h6>{guide.name}</h6>
                                                <p><span className="req-guides-detail">Designation: </span> <span>{guide.qualification}</span></p>
                                                <p><span className="req-guides-detail">Experience: </span><span>{guide.experience}</span></p>
                                                <p><span className="req-guides-detail">Speciality: </span><span>{guide.specialization}</span></p>
                                                <p><span className="req-guides-detail">Guided: </span><span>{guide.guided}</span></p>
                                            </div>
                                            <div className="guide-req-btns">
                                                <button onClick={() => openModal(guide)} className="req-guides-connect">Profile</button>
                                                {requestStatus[guide.userId] === 'requested' ? (
                                                    <div>
                                                        <button className="req-guides-requested" disabled>Requested</button>
                                                    </div>
                                                ) : (guide.availability > 0 ? (
                                                    userRole === 'Student' ? (
                                                        <div>
                                                            <button className="req-guides-connect" onClick={(e) => handleRequest(e, guide.userId)}>Connect</button>
                                                        </div>
                                                    ) : (<div>


                                                        <button className="req-guides-disconnect">Connect</button>
                                                    </div>)

                                                ) : (<>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <button className="req-guides-disconnect">Connect</button>

                                                    </div>
                                                </>))}
                                            </div>
                                            <div className='req-guides-availability'>
                                                {guide.availability === 0 ? (
                                                    <span style={{ color: 'red', fontSize: 'small', margin: '0' }}>Not available</span>
                                                ) : (
                                                    <span style={{ color: 'red', fontSize: 'small', margin: '0' }}></span>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                {isModalOpen && selectedGuide && (
                    <GuideProfile
                        isOpen={isModalOpen}
                        closeModal={closeModal}
                        userId={selectedGuide.userId}
                        name={selectedGuide.name}
                    />
                )}
            </>)}

        </div>
    );
};

export default RequestGuide;
