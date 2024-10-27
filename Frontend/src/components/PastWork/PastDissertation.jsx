import { Link, useParams } from "react-router-dom";
// import 'bootstrap/dist/css/bootstrap.min.css'
import '../CommonPage/pages/Dashboard/dashboard.css'
import './pastdissert.css'
import { IoIosArrowBack, IoIosEye, IoIosJournal, IoMdDownload } from "react-icons/io";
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
    const [fileData, setFileData] = useState([])
    const { userRole } = useAuth();
    const { studentId } = useParams();

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    useEffect(() => {
        fetchStudent();
    }, [studentId]);

    const fetchStudent = async () => {
        try {
            const studentResponse = await axios.get(`http://localhost:5000/${studentId}/student`);
            const student = studentResponse.data[0];
            setStudentDetails(student);

            const { collegeId, departmentId } = student;

            const collegeResponse = await axios.get(`http://localhost:5000/show/colleges/${collegeId}`);
            setCollege(collegeResponse.data[0]);

            const departmentResponse = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
            setDepartment(departmentResponse.data[0]);

            const dissertationResponse = await axios.get(`http://localhost:5000/${studentId}/dissertation`);
            setDissertation(dissertationResponse.data[0]);

            const { guideId } = dissertationResponse.data[0]
            const guideResponse = await axios.get(`http://localhost:5000/${guideId}/guide`);
            const guide = guideResponse.data[0];
            setGuideDetails(guide);

            const res = await axios.get(`http://localhost:5000/${studentId}/get-file`)
            const fileData = res.data[0]
            setFileData(fileData)

        } catch (error) {
            message.error({ content: 'Error fetching data', duration: 3 });
            console.log(error)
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

    const handleBack = () => {
        window.history.back()
    }

    return (
        <div className="common-pg-contents">
            <div className="back-arrow-div" >
                <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>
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
                                        {studentDetails.image ? (
                                            <AdvancedImage cldImg={cld
                                                .image(`${studentDetails.image}`)
                                                .format('auto')
                                                .quality('auto')
                                                .resize(auto().gravity(autoGravity()).width(300).height(300))
                                                .roundCorners(byRadius(2000))} className='common-pg-profile' />
                                        ) : (
                                            <img src="" alt="student image" />
                                        )}
                                    </div>
                                    <div className="common-pg-profile-detail">
                                        <h4>{studentDetails.name}</h4>
                                        <p>{studentDetails.passingYear}</p>
                                    </div>

                                </div>
                                <div className=" pw-student-name">

                                    {guideDetails ? (
                                        <>  <div className="common-pg-profile-img">
                                            {guideDetails.image ? (
                                                <AdvancedImage cldImg={cld
                                                    .image(`${guideDetails.image}`)
                                                    .format('auto')
                                                    .quality('auto')
                                                    .resize(auto().gravity(autoGravity()).width(300).height(300))
                                                    .roundCorners(byRadius(2000))} className='common-pg-profile' />
                                            ) : (
                                                <img src="" alt="guide image" />
                                            )}
                                        </div>
                                            <div className="common-pg-profile-detail">
                                                <h4>{guideDetails.name}</h4>
                                                <p>{guideDetails.specialization}</p>
                                            </div></>
                                    ) : (
                                        <div></div>
                                    )}
                                </div>
                                <div className=" pw-student-name" id='pw-final-sub'>
                                    <p>Final Submission: {fileData.title}</p>
                                    <a href={fileData.fileURL} target='_blank'><IoIosJournal id="pw-download" /></a>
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
