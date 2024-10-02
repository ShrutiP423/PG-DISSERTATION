import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../CommonCard/Guidecard.css";
import axios from "axios";
import { useAuth } from "../../AuthContext";
import face from './face.jpg';
import GuideProfile from "../Guide/GuideProfile";
import { color } from "@cloudinary/url-gen/qualifiers/background";

const RequestGuide = () => {
    const { userId } = useAuth();
    const [department, setDepartment] = useState(null);
    const [guides, setGuides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [requestStatus, setRequestStatus] = useState({});
    const [searchTerm, setSearchTerm] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedGuide, setSelectedGuide] = useState(null);
    const [hasAcceptedGuide, setHasAcceptedGuide] = useState(false); // New state

    const openModal = (guide) => {
        setSelectedGuide(guide);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedGuide(null);
    };

    useEffect(() => {
        const fetchGuides = async () => {
            try {
                let guidesResponse;
                if (userId) {
                    const Sdepartment = await axios.get(`http://localhost:5000/${userId}/student`);
                    const departmentId = Sdepartment.data[0]?.departmentId;
                    setDepartment(departmentId);

                    if (departmentId) {
                        guidesResponse = await axios.get(`http://localhost:5000/guides/${departmentId}`);
                    }

                    const requests = await axios.get(`http://localhost:5000/requests/studentId/${userId}`);
                    const requestMap = {};
                    requests.data.forEach((request) => {
                        requestMap[request.guideId] = request.accepted; // Store acceptance status
                        if (request.acceptance === 1) {
                            setHasAcceptedGuide(true); // Set accepted guide status
                        }
                    });
                    setRequestStatus(requestMap);
                } else {
                    // Fetching all guides if userId is not present
                    guidesResponse = await axios.get(`http://localhost:5000/show/guides`);
                }

                setGuides(guidesResponse.data);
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

    if (loading) {
        return <div>Loading...</div>; // Show loading while fetching data
    }

    const displayGuides = searchResults.length > 0 ? searchResults : guides;

    return (
        <div className="common-pg-contents">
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
                            <p style={{color:"white"}}>Work under the guidance of the expert guides of your university.</p>
                        </div>
                        <div className="top-guides-contents">
                            {hasAcceptedGuide ? ( // Check if a guide request has been accepted
                                <p style={{color:'white'}}>Guide has accepted your request.</p>
                            ) : (
                                displayGuides.map((guide) => (
                                    <div className="top-guides-content expert-main" key={guide.userId}>
                                        <div className="req-guides-img">
                                            <img src={face} alt={`guide ${guide.userId}`} className="top-guide-image" />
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
                                            ) : guide.availability > 0 ? (
                                                <div>
                                                    <button
                                                        className="req-guides-connect"
                                                        onClick={(e) => handleRequest(e, guide.userId)}
                                                    >
                                                        Connect
                                                    </button>
                                                </div>
                                            ) : (
                                                <div style={{ textAlign: "center" }}>
                                                    <button className="req-guides-disconnect" disabled>
                                                        Connect
                                                    </button>
                                                    <span style={{ color: "red", fontSize: "small", margin: "0" }}>Not available</span>
                                                </div>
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
        </div>
    );
};

export default RequestGuide;
