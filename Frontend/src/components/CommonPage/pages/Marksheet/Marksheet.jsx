import React, { useEffect, useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import axios from 'axios';
import { useAuth } from '../../../../AuthContext';
import './marksheet.css';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';

const Marksheet = () => {
    const { userId } = useAuth();
    const [marks, setMarks] = useState([]);
    const [student, setStudent] = useState([]);
    const [department, setDepartment] = useState([]);
    const [totalCredits, setTotalCredits] = useState(0);
    const [grandTotal, setGrandTotal] = useState(0);
    const marksheetRef = useRef(); // Ref to marksheet container

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    useEffect(() => {
        fetchMarks();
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

            // Calculate totalCredits and grandTotal
            let totalCredits = 0;
            let grandTotal = 0;

            markData.forEach((credit) => {
                totalCredits += parseFloat(credit.credits) || 0;
                grandTotal += parseFloat(credit.maxCredits) || 0;
            });

            setGrandTotal(grandTotal);
            setTotalCredits(totalCredits);

            console.log(`Total Credits: ${totalCredits.toFixed(2)}, Grand Total: ${grandTotal.toFixed(2)}`);
        } catch (error) {
            console.error("Error occurred:", error);
        }
    };

    const downloadPDF = async () => {
        const input = marksheetRef.current;
        html2canvas(input).then((canvas) => {
            const imgData = canvas.toDataURL('image/png')
            const pdf = new jsPDF('p', 'mm', 'a4', true)
            const pdfWidth = pdf.internal.pageSize.getWidth()
            const pdfHeight = pdf.internal.pageSize.getHeight()
            const imgWidth = canvas.width
            const imgHeight = canvas.height
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
            const imgX = (pdfWidth - imgWidth * ratio) / 2
            const imgY = 50
            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)
            pdf.save(`${student.name}_marksheet.pdf`)
        })

        // try {
        //     const canvas = await html2canvas(input, {
        //         scale: 3, // Higher scale for better clarity and to avoid cropping
        //         useCORS: true,
        //         scrollX: 0,
        //         scrollY: 0,
        //         windowWidth: document.documentElement.offsetWidth,
        //         windowHeight: document.documentElement.offsetHeight
        //     });

        //     const imgData = canvas.toDataURL('image/png');
        //     const pdf = new jsPDF('p', 'mm', 'a4');
        //     const pdfWidth = pdf.internal.pageSize.getWidth();
        //     const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        //     // Make sure we are adding the image at the correct position
        //     pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        //     pdf.save(`${student.name}_marksheet.pdf`);
        // } catch (error) {
        //     console.error("Error generating PDF:", error);
        // }

    };



    return (
        <div className="common-pg-contents">
            <div className="marksheet" ref={marksheetRef}>
                <div>
                    {student.collegeId}
                </div>
                <div className="student-info">
                    <div className="details">
                        <p><strong>Name:</strong> {student.name}</p>
                        <p><strong>PRN:</strong> {student.prn}</p>
                        <p><strong>Department:</strong> {department.departmentName}</p>
                    </div>
                    <div className="photo-container">
                        <AdvancedImage cldImg={cld.image(`${student.image}`).resize(auto().width(150).height(150))} />
                    </div>
                </div>

                <div className="table-container">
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

                <div className="sign">
                    <p><strong>HOD Signature</strong></p>
                </div>
            </div>

            <button onClick={downloadPDF}>Download Marksheet as PDF</button>
        </div>
    );
};

export default Marksheet;
