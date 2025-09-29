const Course = require('../models/Course');
const Section = require('../models/Section');
const SubSection = require('../models/SubSection'); // ADDED
const Problem = require('../models/Problem'); // ADDED
const Submission = require('../models/Submission'); // ADDED
const cloudinaryService = require('../services/cloudinaryService');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES, ERROR_MESSAGES, PAGINATION } = require('../utils/constants');

class CourseController {
    // Get all courses with pagination and filtering
    async getCourses(req, res, next) {
        try {
            const {
                page = PAGINATION.DEFAULT_PAGE,
                limit = PAGINATION.DEFAULT_LIMIT,
                category,
                difficulty,
                search,
                isPublic = true
            } = req.query;

            const query = { isPublic };
            
            // Add filters
            if (category) query.category = category;
            if (difficulty) query.difficulty = difficulty;
            if (search) {
                query.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (page - 1) * limit;
            const courses = await Course.find(query)
                .populate('instructors', 'name email avatar')
                .populate('sections', 'title order')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            const total = await Course.countDocuments(query);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Courses retrieved successfully',
                data: {
                    courses,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get single course by ID
    async getCourse(req, res, next) {
        try {
            const { id } = req.params;

            const course = await Course.findById(id)
                .populate('instructors', 'name email avatar')
                .populate('mentees', 'name email avatar')
                .populate({
                    path: 'sections',
                    populate: {
                        path: 'problems',
                        select: 'title difficulty xpReward'
                    }
                });

            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            // Check if user has access
            if (!course.isPublic && req.user.role === 'Student') {
                const hasAccess = course.students.includes(req.user.id);
                if (!hasAccess) {
                    return res.status(HTTP_STATUS.FORBIDDEN).json({
                        success: false,
                        message: 'Access denied to this course'
                    });
                }
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Course retrieved successfully',
                data: { course }
            });
        } catch (error) {
            next(error);
        }
    }

    // Create new course (Admin only)
    async createCourse(req, res, next) {
        try {
            const courseData = {
                ...req.body,
                createdBy: req.user.id
            };

            const course = new Course(courseData);
            await course.save();

            logger.logActivity(req.user.id, 'course_created', 'course', { courseId: course._id });

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: SUCCESS_MESSAGES.CREATED,
                data: { course }
            });
        } catch (error) {
            next(error);
        }
    }

    // Update course (Admin only)
    async updateCourse(req, res, next) {
        try {
            const { id } = req.params;
            const updates = req.body;

            const course = await Course.findByIdAndUpdate(
                id,
                { $set: updates },
                { new: true, runValidators: true }
            ).populate('sections');

            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            logger.logActivity(req.user.id, 'course_updated', 'course', { courseId: id });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.UPDATED,
                data: { course }
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Delete course with cascading deletion
    async deleteCourse(req, res, next) {
        try {
            const { id } = req.params;

            const course = await Course.findById(id);
            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            console.log(`[CASCADE DELETE] Starting deletion for course ${id}`);

            // STEP 1: Get all sections in this course
            const sections = await Section.find({ courseId: id });
            console.log(`[CASCADE DELETE] Found ${sections.length} sections`);

            // STEP 2: Get all subsections in these sections
            const sectionIds = sections.map(s => s._id);
            const subsections = await SubSection.find({ sectionId: { $in: sectionIds } });
            console.log(`[CASCADE DELETE] Found ${subsections.length} subsections`);

            // STEP 3: Delete all submissions for problems in this course
            const submissionDeleteResult = await Submission.deleteMany({ problemId: { $in: await Problem.find({ courseId: id }).distinct('_id') } });
            console.log(`[CASCADE DELETE] Deleted ${submissionDeleteResult.deletedCount} submissions`);

            // STEP 4: Delete all problems in this course
            const problemDeleteResult = await Problem.deleteMany({ courseId: id });
            console.log(`[CASCADE DELETE] Deleted ${problemDeleteResult.deletedCount} problems`);

            // STEP 5: Delete all subsections
            const subsectionDeleteResult = await SubSection.deleteMany({ sectionId: { $in: sectionIds } });
            console.log(`[CASCADE DELETE] Deleted ${subsectionDeleteResult.deletedCount} subsections`);

            // STEP 6: Delete all sections
            const sectionDeleteResult = await Section.deleteMany({ courseId: id });
            console.log(`[CASCADE DELETE] Deleted ${sectionDeleteResult.deletedCount} sections`);

            // STEP 7: Delete cover image from Cloudinary
            if (course.coverImage?.public_id) {
                await cloudinaryService.deleteFile(course.coverImage.public_id);
                console.log(`[CASCADE DELETE] Deleted cover image from Cloudinary`);
            }

            // STEP 8: Delete the course
            await Course.findByIdAndDelete(id);
            console.log(`[CASCADE DELETE] Deleted course ${id}`);

            logger.logActivity(req.user.id, 'course_deleted', 'course', { 
                courseId: id,
                deletedSections: sectionDeleteResult.deletedCount,
                deletedSubsections: subsectionDeleteResult.deletedCount,
                deletedProblems: problemDeleteResult.deletedCount,
                deletedSubmissions: submissionDeleteResult.deletedCount
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED,
                data: {
                    deletedSections: sectionDeleteResult.deletedCount,
                    deletedSubsections: subsectionDeleteResult.deletedCount,
                    deletedProblems: problemDeleteResult.deletedCount,
                    deletedSubmissions: submissionDeleteResult.deletedCount
                }
            });
        } catch (error) {
            console.error('[CASCADE DELETE] Error:', error);
            next(error);
        }
    }

    // Upload course cover image
    async uploadCoverImage(req, res, next) {
        try {
            const { id } = req.params;

            if (!req.file) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'No file provided'
                });
            }

            const course = await Course.findById(id);
            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            // Upload to Cloudinary
            const uploadResult = await cloudinaryService.uploadCourseImage(req.file.buffer);

            // Delete old image if exists
            if (course.coverImage?.public_id) {
                await cloudinaryService.deleteFile(course.coverImage.public_id);
            }

            // Update course cover image
            course.coverImage = {
                url: uploadResult.url,
                public_id: uploadResult.public_id
            };
            await course.save();

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.FILE_UPLOADED,
                data: {
                    coverImage: course.coverImage
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Enroll student in course
    async enrollStudent(req, res, next) {
        try {
            const { id } = req.params;
            const { studentId } = req.body;

            const course = await Course.findById(id);
            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            // Check if already enrolled
            if (course.students.includes(studentId)) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Student already enrolled'
                });
            }

            course.students.push(studentId);
            await course.save();

            logger.logActivity(req.user.id, 'student_enrolled', 'course', { 
                courseId: id, 
                studentId 
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Student enrolled successfully'
            });
        } catch (error) {
            next(error);
        }
    }

    // Get course statistics
    async getCourseStats(req, res, next) {
        try {
            const { id } = req.params;

            const course = await Course.findById(id).populate('sections');
            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            const stats = {
                totalSections: course.sections.length,
                totalProblems: course.totalProblems,
                enrolledStudents: course.students.length,
                estimatedDuration: course.estimatedDuration
            };

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Course statistics retrieved successfully',
                data: { stats }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new CourseController();
