import multer from "multer";
// Configure multer to use memory storage for file uploads
const storage = multer.memoryStorage();
// Create an instance of multer with the specified storage configuration
const upload = multer({
    storage
});

export default upload;