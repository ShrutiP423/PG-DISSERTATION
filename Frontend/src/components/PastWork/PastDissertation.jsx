import { Link, useParams } from "react-router-dom";
// import 'bootstrap/dist/css/bootstrap.min.css'
import '../CommonPage/pages/Dashboard/dashboard.css'
import './pastdissert.css'
import { IoMdDownload } from "react-icons/io";
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from '../../AuthContext'
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { message } from "antd";

const PastDissertation = () => {
    const [loading, setLoading] = useState(true);
    const [studentDetails, setStudentDetails] = useState({});
    const [dissertation, setDissertation] = useState({})
    const [college, setCollege] = useState({})
    const [department, setDepartment] = useState({})
    const [guideDetails, setGuideDetails] = useState({})
    const { userRole } = useAuth();
    const { userId } = useParams();

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    useEffect(() => {
        fetchStudent();
    }, [userId]);

    const fetchStudent = async () => {
        try {
            const studentResponse = await axios.get(`http://localhost:5000/${userId}/student`);
            const student = studentResponse.data[0];
            setStudentDetails(student);

            console.log(studentDetails)
            const { collegeId, departmentId } = student;

            const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
            setCollege(collegeResponse.data[0]);

            const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
            setDepartment(departmentResponse.data[0]);

            const dissertationResponse = await axios.get(`http://localhost:5000/${userId}/dissertation`);
            setDissertation(dissertationResponse.data[0]);

            const { guideId } = dissertation
            const guideResponse = await axios.get(`http://localhost:5000/${guideId}/guide`);
            const guide = guideResponse.data[0];
            setGuideDetails(guide);
            console.log(guideId)
            console.log(guide)


        } catch (error) {
            message.error('Error fetching data:', error);
        }
        setLoading(false)
    };

    const formatDate = (date) => {
        if (!(date instanceof Date)) {
            date = new Date(date)
        }
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-indexed
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };



    return (
        <div>
            <div className="common-pg-dashboard-nav">
                <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item">
                            {/* <Link to={`/studentdashboard/${studentid}`}>Student</Link> */}
                            {userRole === 'Guide' ? (
                                <Link to="#">Student</Link>

                            ) : (
                                <Link to={`/${userId}/studentdashboard`}>Student</Link>

                            )}
                        </li>
                        <li className="breadcrumb-item active" aria-current="page">Dissertation</li>
                    </ol>
                </nav></div>
            <div className="pw-content">
                {loading ? (
                    <p>Loading...</p> // Show loading message
                ) : (
                    <>
                        <div className='pw-project-div'>
                            <div className="pw-head">
                                <h4>{dissertation.topic}</h4>
                                <p id="common-pg-field">{department.departmentName}</p>
                                <p id="common-pg-college">{college.collegeName}</p>
                            </div>
                            <hr />
                            <div className="pw-details">
                                <div className="pw-student-name">
                                    <div className="common-pg-profile-img">
                                        <AdvancedImage cldImg={cld
                                            .image(`${studentDetails.image}`)
                                            .format('auto')
                                            .quality('auto')
                                            .resize(auto().gravity(autoGravity()).width(300).height(300))
                                            .roundCorners(byRadius(2000))} className='common-pg-profile' /></div>
                                    <div className="common-pg-profile-detail">
                                        <h4>{studentDetails.name}</h4>
                                        <p>{studentDetails.passingYear}</p>
                                    </div>

                                </div>
                                <div className=" pw-student-name">

                                    {guideDetails ? (
                                        <>  <div className="common-pg-profile-img">
                                            <AdvancedImage cldImg={cld
                                                .image(`${guideDetails.image}`)
                                                .format('auto')
                                                .quality('auto')
                                                .resize(auto().gravity(autoGravity()).width(300).height(300))
                                                .roundCorners(byRadius(2000))} className='common-pg-profile' /></div>
                                            <div className="common-pg-profile-detail">
                                                <h4>{guideDetails.name}</h4>
                                                <p>{guideDetails.specialization}</p>
                                            </div></>
                                    ) : (
                                        <div></div>
                                    )}
                                </div>
                                <div className=" pw-student-name">
                                    <h6>Final submission download</h6>
                                    <p><IoMdDownload  id="pw-download"/></p>
                                </div>

                            </div>


                            <div className="pw-project-details">

                                <p style={{ fontWeight: "bold" }}>Description </p>
                                <p>{dissertation.description}</p>
                                <hr />
                                <p><span style={{ fontWeight: "bold" }}>Start Date:</span> <span>{new Date(dissertation.startDate).toLocaleDateString('en-US', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}&nbsp;&nbsp;&nbsp;</span> <span style={{ fontWeight: "bold" }}>End Date: </span>{" "}
                                    <span>
                                        {new Date(
                                            new Date(dissertation.endDate).getTime()
                                        ).toLocaleDateString("en-US", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric"
                                        })}
                                    </span></p>
                            </div>

                        </div>


                    </>
                )}  </div>
        </div>)
};

export default PastDissertation;
