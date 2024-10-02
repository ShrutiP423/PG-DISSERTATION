const { Storage } = require('@google-cloud/storage');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
require('dotenv').config();

const storage = new Storage({
  keyFilename: 'serviceAccountKey.json', 
  projectId: process.env.PROJECT_ID, 
});
const bucket = storage.bucket(process.env.FIREBASE_STORAGE_BUCKET); 

const checkPlagiarismController = async (req, res) => {
    console.log(req.file); 
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    const uploadedFilePath = req.file.path;
    const uploadedFileContent = fs.readFileSync(uploadedFilePath, 'utf8'); // Read uploaded file content

    try {
        // Retrieve files only from the "files" folder
        const [files] = await bucket.getFiles({ prefix: 'files/' });
        const plagiarismResults = [];

        const processedFiles = new Set(); 

        for (const file of files) {
            if (!processedFiles.has(file.name)) { 
                const fileContent = await downloadFileContent(file.name);
                const plagiarismPercentage = calculatePlagiarism(uploadedFileContent, fileContent);

                if (plagiarismPercentage > 0) {
                    const cleanFileName = path.basename(file.name); 
                    plagiarismResults.push({ fileName: cleanFileName, percentage: plagiarismPercentage });
                }

                processedFiles.add(file.name); 
            }
        }

        // Delete the uploaded file after processing
        fs.unlinkSync(uploadedFilePath);

       
        return res.status(200).json(plagiarismResults);
    } catch (error) {
        console.error('Error checking plagiarism:', error);
        return res.status(500).json({ message: 'Error checking plagiarism' });
    } finally {
        // Delete the file from the "upload" folder in Firebase after processing
        await deleteUploadedFile(req.file.filename);
    }
};

// Function to download file content from Firebase
const downloadFileContent = async (fileName) => {
    return new Promise((resolve, reject) => {
        const file = bucket.file(fileName);
        const stream = file.createReadStream();
        let data = '';

        stream.on('data', (chunk) => {
            data += chunk.toString();
        });

        stream.on('end', () => {
            resolve(data);
        });

        stream.on('error', (error) => {
            reject(error);
        });
    });
};

const deleteUploadedFile = async (fileName) => {
  try {
      const filePath = `upload/${fileName}`;
      const file = bucket.file(filePath);

      const [exists] = await file.exists();
      if (!exists) {
          console.log(`File ${fileName} does not exist in Firebase Storage.`);
          return;
      }

      await file.delete();
      console.log(`File ${fileName} deleted successfully.`);
  } catch (error) {
      console.error(`Error deleting file ${fileName}:`, error.message);
  }
};

// Function to calculate plagiarism percentage
const calculatePlagiarism = (uploadedContent, fileContent) => {
    const uploadedWords = uploadedContent.split(/\s+/).filter(Boolean);
    const fileWords = fileContent.split(/\s+/).filter(Boolean);

    const totalWords = uploadedWords.length; 
    const matchingWords = uploadedWords.filter(word => fileWords.includes(word)).length; 

    const plagiarismPercentage = ((matchingWords / totalWords) * 100).toFixed(2);

    return Math.min(plagiarismPercentage, 100); 
};

module.exports = {
    checkPlagiarismController,
};
