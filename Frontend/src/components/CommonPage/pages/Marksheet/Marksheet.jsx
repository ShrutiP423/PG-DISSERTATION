import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../../../AuthContext';
import './marksheet.css';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { AdvancedImage } from '@cloudinary/react';
import { ClipLoader } from 'react-spinners';
import { IoIosArrowBack } from 'react-icons/io';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import 'jspdf-autotable'; // Import the autotable plugin
import { useReactToPrint } from 'react-to-print';
import { useParams } from 'react-router-dom';

const Marksheet = () => {
    const { userId } = useParams();
    const [marks, setMarks] = useState([]);
    const [student, setStudent] = useState([]);
    const [department, setDepartment] = useState([]);
    const [totalCredits, setTotalCredits] = useState(0);
    const [publish, setPublish] = useState({});
    const [grandTotal, setGrandTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const marksheetRef = useRef(null);

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    useEffect(() => {
        fetchMarks();
        fetchPublish();
    }, []);

    const fetchMarks = async () => {
        try {
            const studentRes = await axios.get(`http://localhost:5000/${userId}/student`);
            const studentData = studentRes.data[0];
            setStudent(studentData);

            const collegeId = studentData.collegeId;
            const departmentId = studentData.departmentId;

            const departmentRes = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
            const departmentData = departmentRes.data[0];
            setDepartment(departmentData);

            const markRes = await axios.get(`http://localhost:5000/${userId}/get/marks`);
            const markData = markRes.data;

            setMarks((prevMarks) => {
                if (JSON.stringify(prevMarks) !== JSON.stringify(markData)) {
                    return markData;
                }
                return prevMarks;
            });

            let totalCredits = 0;
            let grandTotal = 0;
            markData.forEach((credit) => {
                totalCredits += parseFloat(credit.credits) || 0;
                grandTotal += parseFloat(credit.maxCredits) || 0;
            });

            setGrandTotal(grandTotal);
            setTotalCredits(totalCredits);

        } catch (error) {
            console.error("Error occurred:", error);
        }
        setLoading(false);
    };

    const fetchPublish = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/${userId}/publish`);
            setPublish(response.data);
        } catch (error) {
            console.error('Error fetching publish data:', error);
        }
    };

    // Function to generate and download the PDF
    const generatePDF = () => {
        if (!student || !marks) return; // If student or marks data isn't loaded, do nothing

        const doc = new jsPDF();

        // Set font and size for text in the PDF
        doc.setFont('helvetica');
        doc.setFontSize(12);

        // Define shift values for dynamic positioning
        const xShift = 10;  // Horizontal shift (in mm)
        const yShift = 20;  // Vertical shift (in mm)

        // Add dynamic student info from studentData prop with shifts
        const { name, prn, collegeId, image } = student;
        const { departmentName } = department;

        // Shifting student name and ID in the PDF
        doc.text(`Student Name: ${name}`, xShift, yShift);
        doc.text(`PRN: ${prn}`, xShift, yShift + 10);
        doc.text(`College ID: ${collegeId}`, xShift, yShift + 20);
        doc.text(`Department: ${departmentName}`, xShift, yShift + 30);

        // Add student photo (image from Cloudinary)
        const img = cld.image(image).resize(auto().width(50).height(50));
        const imageUrl = img.toURL();
        doc.addImage(imageUrl, 'JPEG', xShift + 100, yShift, 50, 50);

        // Adding space before the table starts
        const tableStartY = yShift + 70;

        // Columns for the table
        const columns = ['Task Name', 'Credits Achieved', 'Total Credits'];

        // Rows for the table (dynamically from marks data)
        const rows = marks.map(task => [
            task.taskName,
            task.credits,
            task.maxCredits
        ]);

        // Render the table with dynamic data, shifted for position
        doc.autoTable({
            head: [columns],
            body: rows,
            startY: tableStartY,  // The table will start after the student info
            margin: { left: xShift },  // Left margin for table to align with text
            theme: 'striped',
        });

        // Adding the total credits and grand total
        doc.text(`Total Credits Achieved: ${totalCredits}`, xShift, tableStartY + rows.length * 10 + 10);
        doc.text(`Grand Total: ${grandTotal}`, xShift, tableStartY + rows.length * 10 + 20);

        // Save the PDF with the name 'marksheet.pdf'
        doc.save(`${name}_marksheet.pdf`);
    };

    const handleBack = () => {
        window.history.back();
    };

    return (
        <div className="common-pg-contents">
            <div className="back-arrow-div">
                <span onClick={handleBack} className="back-arrow-span">
                    <IoIosArrowBack className="back-arrow" />Back
                </span>
            </div>

            {loading ? (
                <div className="loader-container">
                    <ClipLoader color="var(--secondary-color-1)" loading={loading} size={50} className="loader" />
                    <p>Loading...</p>
                </div>
            ) : (
                <>
                    {publish.publish === 1 ? (
                        <>
                            <div className="marksheet" ref={marksheetRef}>
                                <div>{student.collegeId}</div>
                                <div className="marksheet-student-info">
                                    <div className="marksheet-details">
                                        <p><strong>Name:</strong> {student.name}</p>
                                        <p><strong>PRN:</strong> {student.prn}</p>
                                        <p><strong>Department:</strong> {department.departmentName}</p>
                                    </div>
                                    <div className="marksheet-photo-container">
                                        <AdvancedImage cldImg={cld.image(`${student.image}`).resize(auto().width(150).height(150))} />
                                    </div>
                                </div>

                                <div className="marksheet-table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Task Name</th>
                                                <th>Credits Achieved</th>
                                                <th>Total Credits</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {marks.map((task, index) => (
                                                <tr key={index}>
                                                    <td>{task.taskName}</td>
                                                    <td>{task.credits}</td>
                                                    <td>{task.maxCredits}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr>
                                                <td colSpan="2"><strong>Total Credits Achieved</strong></td>
                                                <td>{totalCredits}</td>
                                            </tr>
                                            <tr>
                                                <td colSpan="2"><strong>Grand Total</strong></td>
                                                <td>{grandTotal}</td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>

                                <div className="marksheet-sign">
                                    <p><strong>HOD Signature</strong></p>
                                </div>
                            </div>

                            {/* Button to download the marksheet as PDF */}
                            <button onClick={generatePDF}>Download Marksheet as PDF</button>
                        </>
                    ) : (
                        <div>Marksheet not available! Get all tasks approved for the marksheet.</div>
                    )}
                </>
            )}
        </div>
    );
};

export default Marksheet;