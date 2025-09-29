const Section = require('../models/Section');
const Course = require('../models/Course');
const SubSection = require('../models/SubSection'); // ADDED
const Problem = require('../models/Problem');
const Submission = require('../models/Submission'); // ADDED
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');

class SectionController {
    // Create new section
    async createSection(req, res, next) {
        try {
            const { courseId } = req.params;
            const sectionData = {
                ...req.body,
                courseId
            };

            // Verify course exists
            const course = await Course.findById(courseId);
            if (!course) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Course not found'
                });
            }

            const section = new Section(sectionData);
            await section.save();

            // Add section to course
            course.sections.push(section._id);
            await course.save();

            logger.logActivity(req.user.id, 'section_created', 'section', { 
                sectionId: section._id, 
                courseId 
            });

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: SUCCESS_MESSAGES.CREATED,
                data: { section }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get sections by course
    async getSectionsByCourse(req, res, next) {
        try {
            const { courseId } = req.params;

            const sections = await Section.find({ courseId })
                .populate('problems', 'title difficulty xpReward')
                .populate('subsections')
                .sort({ order: 1, createdAt: 1 });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Sections retrieved successfully',
                data: { sections }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get single section
    async getSection(req, res, next) {
        try {
            const { id } = req.params;

            const section = await Section.findById(id)
                .populate('courseId', 'title description')
                .populate('problems')
                .populate('subsections');

            if (!section) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Section not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Section retrieved successfully',
                data: { section }
            });
        } catch (error) {
            next(error);
        }
    }

    // Update section
    async updateSection(req, res, next) {
        try {
            const { id } = req.params;
            const updates = req.body;

            const section = await Section.findByIdAndUpdate(
                id,
                { $set: updates },
                { new: true, runValidators: true }
            ).populate('problems');

            if (!section) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Section not found'
                });
            }

            logger.logActivity(req.user.id, 'section_updated', 'section', { sectionId: id });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.UPDATED,
                data: { section }
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Delete section with cascading deletion
    async deleteSection(req, res, next) {
        try {
            const { id } = req.params;

            const section = await Section.findById(id);
            if (!section) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Section not found'
                });
            }

            console.log(`[CASCADE DELETE] Starting deletion for section ${id}`);

            // STEP 1: Get all subsections in this section
            const subsections = await SubSection.find({ sectionId: id });
            console.log(`[CASCADE DELETE] Found ${subsections.length} subsections`);

            // STEP 2: Delete all submissions for problems in this section
            const problemIds = await Problem.find({ sectionId: id }).distinct('_id');
            const submissionDeleteResult = await Submission.deleteMany({ problemId: { $in: problemIds } });
            console.log(`[CASCADE DELETE] Deleted ${submissionDeleteResult.deletedCount} submissions`);

            // STEP 3: Delete all problems in this section
            const problemDeleteResult = await Problem.deleteMany({ sectionId: id });
            console.log(`[CASCADE DELETE] Deleted ${problemDeleteResult.deletedCount} problems`);

            // STEP 4: Delete all subsections in this section
            const subsectionDeleteResult = await SubSection.deleteMany({ sectionId: id });
            console.log(`[CASCADE DELETE] Deleted ${subsectionDeleteResult.deletedCount} subsections`);

            // STEP 5: Remove section from course
            await Course.findByIdAndUpdate(
                section.courseId,
                { $pull: { sections: id } }
            );

            // STEP 6: Delete the section
            await Section.findByIdAndDelete(id);
            console.log(`[CASCADE DELETE] Deleted section ${id}`);

            logger.logActivity(req.user.id, 'section_deleted', 'section', { 
                sectionId: id,
                deletedSubsections: subsectionDeleteResult.deletedCount,
                deletedProblems: problemDeleteResult.deletedCount,
                deletedSubmissions: submissionDeleteResult.deletedCount
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED,
                data: {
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

    // Reorder sections
    async reorderSections(req, res, next) {
        try {
            const { courseId } = req.params;
            const { sectionIds } = req.body;

            // Update order for each section
            const updates = sectionIds.map((sectionId, index) => ({
                updateOne: {
                    filter: { _id: sectionId, courseId },
                    update: { order: index }
                }
            }));

            await Section.bulkWrite(updates);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Sections reordered successfully'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new SectionController();
