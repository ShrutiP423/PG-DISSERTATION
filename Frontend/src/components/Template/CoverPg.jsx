import React, { useState, useEffect } from 'react';
// Import the necessary modules from the legacy build of pdfjs
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist/legacy/build/pdf';

// Define a function to load the worker dynamically
const loadPdfWorker = async () => {
    const worker = await import('pdfjs-dist/legacy/build/pdf.worker.entry'); // Legacy build for compatibility
    GlobalWorkerOptions.workerSrc = worker;
};

const CoverPg = ({ pdfUrl }) => {
    const [coverImage, setCoverImage] = useState(null);

    useEffect(() => {
        if (pdfUrl) {
            loadPdfWorker();  // Load the worker
            fetchPdfCover(pdfUrl);
        }
    }, [pdfUrl]);

    const fetchPdfCover = async (url) => {
        try {
            const loadingTask = getDocument(url);
            const pdf = await loadingTask.promise;
            const page = await pdf.getPage(1);  // Get the first page

            const viewport = page.getViewport({ scale: 1.5 });  // Set the desired scale
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport,
            };

            // Render the first page into the canvas
            await page.render(renderContext).promise;

            // Convert canvas to data URL (image)
            const coverImageUrl = canvas.toDataURL();
            setCoverImage(coverImageUrl);
        } catch (error) {
            console.error("Error loading PDF", error);
        }
    };

    return (
        <div>
            {coverImage ? (
                <img src={coverImage} alt="PDF Cover" style={{ width: '200px', height: 'auto' }} />
            ) : (
                <p>Loading cover...</p>
            )}
        </div>
    );
};

export default CoverPg;
