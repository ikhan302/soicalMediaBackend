import { v2 as cloudinary } from "cloudinary";
import fs from 'fs'
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.API_SECRECT,
});

const uploadFile = async (filepath) => {
  try {
    console.log(process.env.CLOUDINARY_API_KEY)
    const reult = await cloudinary.uploader.upload(filepath)
    console.log("file uploaded successfully :", reult)
    fs.unlinkSync(filepath)
    return reult
  } catch (error) {
    fs.unlinkSync(filepath)
    console.log("heeloo:",error)
  }
}

const deleteFile = async (public_id) => {
  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (error) {
    console.error("Cloudinary delete failed:", error.message);
  }
}

export {uploadFile,deleteFile}