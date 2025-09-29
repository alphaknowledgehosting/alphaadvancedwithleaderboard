const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const logger = require('../utils/logger');

class CloudinaryService {
    constructor() {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        });
    }

    async uploadFromBuffer(buffer, options = {}) {
        const {
            folder = 'alpha-knowledge',
            resourceType = 'auto',
            transformation = [],
            format = 'auto'
        } = options;

        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: folder,
                    resource_type: resourceType,
                    transformation: [
                        { quality: 'auto' },
                        { fetch_format: format },
                        ...transformation
                    ],
                    unique_filename: true,
                    use_filename: true
                },
                (error, result) => {
                    if (error) {
                        logger.error('Cloudinary upload error:', error);
                        reject(new Error('Upload failed: ' + error.message));
                    } else {
                        logger.info(`File uploaded to Cloudinary: ${result.public_id}`);
                        resolve({
                            url: result.secure_url,
                            public_id: result.public_id,
                            format: result.format,
                            width: result.width,
                            height: result.height,
                            bytes: result.bytes
                        });
                    }
                }
            );

            streamifier.createReadStream(buffer).pipe(uploadStream);
        });
    }

    async uploadFile(filePath, options = {}) {
        try {
            const {
                folder = 'alpha-knowledge',
                transformation = [],
                format = 'auto'
            } = options;

            const result = await cloudinary.uploader.upload(filePath, {
                folder: folder,
                transformation: [
                    { quality: 'auto' },
                    { fetch_format: format },
                    ...transformation
                ],
                unique_filename: true,
                use_filename: true
            });

            logger.info(`File uploaded to Cloudinary: ${result.public_id}`);
            
            return {
                success: true,
                url: result.secure_url,
                public_id: result.public_id,
                format: result.format,
                width: result.width,
                height: result.height,
                bytes: result.bytes
            };
        } catch (error) {
            logger.error('Cloudinary upload error:', error);
            return {
                success: false,
                error: 'Upload failed: ' + error.message
            };
        }
    }

    async deleteFile(publicId) {
        try {
            const result = await cloudinary.uploader.destroy(publicId);
            
            if (result.result === 'ok') {
                logger.info(`File deleted from Cloudinary: ${publicId}`);
                return { success: true };
            } else {
                logger.warn(`File deletion failed: ${publicId}`);
                return { success: false, error: 'Deletion failed' };
            }
        } catch (error) {
            logger.error('Cloudinary deletion error:', error);
            return { success: false, error: error.message };
        }
    }

    async generateTransformedUrl(publicId, transformations = []) {
        try {
            const url = cloudinary.url(publicId, {
                transformation: transformations,
                secure: true
            });
            
            return { success: true, url };
        } catch (error) {
            logger.error('URL generation error:', error);
            return { success: false, error: error.message };
        }
    }

    // Predefined transformations
    getAvatarTransformation() {
        return [
            { width: 200, height: 200, crop: 'fill', gravity: 'face' },
            { radius: 'max' },
            { quality: 'auto' },
            { fetch_format: 'auto' }
        ];
    }

    getCourseImageTransformation() {
        return [
            { width: 800, height: 400, crop: 'fill' },
            { quality: 'auto' },
            { fetch_format: 'auto' }
        ];
    }

    getThumbnailTransformation() {
        return [
            { width: 300, height: 200, crop: 'fill' },
            { quality: 'auto' },
            { fetch_format: 'auto' }
        ];
    }

    async uploadAvatar(buffer) {
        return this.uploadFromBuffer(buffer, {
            folder: 'alpha-knowledge/avatars',
            transformation: this.getAvatarTransformation()
        });
    }

    async uploadCourseImage(buffer) {
        return this.uploadFromBuffer(buffer, {
            folder: 'alpha-knowledge/courses',
            transformation: this.getCourseImageTransformation()
        });
    }

    async getUploadSignature(timestamp, folder = 'alpha-knowledge') {
        try {
            const signature = cloudinary.utils.api_sign_request(
                { timestamp, folder },
                process.env.CLOUDINARY_API_SECRET
            );

            return {
                success: true,
                signature,
                timestamp,
                api_key: process.env.CLOUDINARY_API_KEY,
                cloud_name: process.env.CLOUDINARY_CLOUD_NAME
            };
        } catch (error) {
            logger.error('Signature generation error:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new CloudinaryService();
