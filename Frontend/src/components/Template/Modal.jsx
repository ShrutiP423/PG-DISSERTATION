import React, { useRef } from 'react'
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

export const Modal = ({ setModal, template }) => {
    const modalRef = useRef();
    const handleClose = (e) => {
        if (modalRef.current === e.target) {
            setModal(false)
        }
    }
    return (
        <div ref={modalRef} onClick={handleClose} className='backshadow'>

            <div className='custom-modal'>
                <div className='delete-icon'
                    onClick={() => setModal(false)}>
                    x
                </div>
                {/* <embed src={template} type="application/pdf" width={100 + '%'} height={100 + '%'} /> */}
                <iframe
                    src={`https://docs.google.com/gview?url=${template}&embedded=true`}
                    style={{ width: '600px', height: '400px' }}
                    frameBorder="0"
                ></iframe>
            </div>

        </div>
    )
}
