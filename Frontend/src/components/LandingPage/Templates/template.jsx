import React from 'react';
import { Link } from 'react-router-dom';
import '../../Template/template.css';

const Template = () => {
    // Sample data for demonstration
    const researchData = [
        {
            id: 1,
            image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
            author: "Soumya Sharma",
            guide: "Abhishek Patel"
        },
        {
            id: 2,
            image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
            author: "Soumya Sharma",
            guide: "Abhishek Patel"
        },
        {
            id: 3,
            image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
            author: "Soumya Sharma",
            guide: "Abhishek Patel"
        },
        {
            id: 3,
            image: "https://cdn-images.zety.com/pages/4_pdf_word_resume_modern_1.jpg?1648454089",
            author: "Soumya Sharma",
            guide: "Abhishek Patel"
        }
    ];

    return (
        <div className="templates">
            <h2>Templates</h2>
            <div className="template-contents">
                {researchData.map((research) => (
                    <div className="template-content" key={research.id}>
                        <Link to={'/Document'}>
                            <img src={research.image} alt={`Research ${research.id}`} className="template-image" />
                            <p>Lorem ipsum dolor sit amet consectetur adipisicing elit.</p>
                        </Link>                    </div>
                ))}
            </div>
            <div>
                <button className="faqs-more-faqs">
                    <Link to="/templates">View More</Link>
                </button>
            </div>
        </div>
    );
};

export default Template;
