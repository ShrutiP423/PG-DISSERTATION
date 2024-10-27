require('dotenv').config();
const pool = require('../config/dbconnection')
const uniqid = require('uniqid');
const cloudinary = require('../uploads/upload');

exports.addTemplates = async (req, res) => {
    const { title, filename, filetype, fileUrl, image, domain, author } = req.body;
    const {adminId} = req.params
    const templateId = 'temp' + uniqid();
  
    try {
console.log(fileUrl)
      await cloudinary.uploader.upload(
        image, {
        upload_preset: 'pic_upload',
        public_id: `${templateId}_profile`,
        allowed_formats: ['jpg', 'png', 'webp', 'jpeg', 'svg', 'ico']
      }
      )
        .catch((error) => {
          console.log('image err',error);
        });
      const image_id = `${templateId}_profile`

      const sql = 'INSERT INTO Templates (templateId ,adminId,  title, author, image,	filename, fileUrl,filetype, domain) VALUES (?,?,?,?,?,?,?,?,?)';
      pool.query(sql, [templateId, adminId, title, author, image_id, filename, fileUrl, filetype, domain], (err, result) => {
  
        if (err) {
          console.error('Error inserting Task data: ', err);
          res.status(500).send('Server error');
          return;
        }
        res.status(200).send('Task Added successfully!');
      });
    } catch (error) {
      console.log("Error! ", error)
      res.status(500).send('Error!')
    }
  };
  
  exports.getTemplates = async (req, res) => {
    try {
      //const {userId} = req.params;
      const sql = 'SELECT * FROM Templates ';
      pool.query(sql, (err, result) => {
        if (err) {
          console.log('Error getting reservation:', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      });
    } catch (error) {
      console.error('Error in getReservation:', error);
      res.status(500).send('Error');
    }
  };
  
  exports.getTemplateById = async (req, res) => {
    try {
      const { templateId } = req.params;
      const sql = 'SELECT * FROM Templates where templateId=? ';
      pool.query(sql, [templateId], (err, result) => {
        if (err) {
          console.log('Error getting dissertations:', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      });
    } catch (error) {
      console.error('Error in getDissertations:', error);
      res.status(500).send('Error');
    }
  };

  exports.maxTemplates = async(req, res)=>{
    try {
      const sql = 'SELECT * FROM Templates ORDER BY views DESC LIMIT 4'
      pool.query(sql, (err, result)=>{
        if(err){
          res.status(404).json({message: 'Error occurred.'})
        }
        res.status(200).json(result)
      })
    } catch (error) {
      console.error('Error in maxtemplates:', error);
      res.status(500).send('Error');
    }
  }

  exports.updateTemplateViews = async (req, res) => {
    try {
      const { templateId } = req.params
      pool.query('UPDATE Templates SET views = views + 1 WHERE templateId = ?', [templateId], (err, result) => {
        if (err) {
          res.status(500).send('Server error.')
        }
      })
    } catch (error) {
      console.error('Error in updateTemplateViews:', error);
      res.status(500).send('Error');
    }
  }