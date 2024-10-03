require('dotenv').config();
const jwt= require('jsonwebtoken')
const secret = process.env.JWT_SECRET
const crypto = require('crypto')

exports.generateAccessToken=(id)=>{
if(!id){
    console.log('Payload required.')
}
const maxAge = 3
return jwt.sign({id}, secret, { expiresIn:maxAge})

}