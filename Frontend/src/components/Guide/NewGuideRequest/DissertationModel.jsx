// DissertationModal.jsx
import React from 'react';
import './DissertationModel.css';

const DissertationModal = ({ isOpen, onClose, dissertation }) => {
    if (!isOpen) return null;

    return (
        <div className="dissert-modal-overlay" onClick={onClose}>
            <div className="dissert-modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>{dissertation.name}</h2>
                <p>{dissertation.description}</p>
                <button onClick={onClose}>Close</button>
            </div>
        </div>
    );
};

export default DissertationModal;
