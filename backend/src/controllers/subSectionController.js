const SubSection = require('../models/SubSection');
const Section = require('../models/Section');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission'); // ADDED
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');

class SubSectionController {
    // Create new subsection
    async createSubSection(req, res, next) {
        try {
            const { sectionId } = req.params;
            const subSectionData = {
                ...req.body,
                sectionId
            };

            // Verify section exists
            const section = await Section.findById(sectionId);
            if (!section) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Section not found'
                });
            }

            const subSection = new SubSection(subSectionData);
            await subSection.save();

            // Add subsection to section
            section.subsections.push(subSection._id);
            await section.save();

            logger.logActivity(req.user.id, 'subsection_created', 'subsection', { 
                subSectionId: subSection._id, 
                sectionId 
            });

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: SUCCESS_MESSAGES.CREATED,
                data: { subSection }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get subsections by section
    async getSubSectionsBySection(req, res, next) {
        try {
            const { sectionId } = req.params;

            const subSections = await SubSection.find({ sectionId })
                .populate('problems', 'title difficulty xpReward')
                .sort({ order: 1, createdAt: 1 });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Subsections retrieved successfully',
                data: { subSections }
            });
        } catch (error) {
            next(error);
        }
    }

    // Update subsection
    async updateSubSection(req, res, next) {
        try {
            const { id } = req.params;
            const updates = req.body;

            const subSection = await SubSection.findByIdAndUpdate(
                id,
                { $set: updates },
                { new: true, runValidators: true }
            ).populate('problems');

            if (!subSection) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Subsection not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.UPDATED,
                data: { subSection }
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Delete subsection with cascading deletion
    async deleteSubSection(req, res, next) {
        try {
            const { id } = req.params;

            const subSection = await SubSection.findById(id);
            if (!subSection) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Subsection not found'
                });
            }

            console.log(`[CASCADE DELETE] Starting deletion for subsection ${id}`);

            // STEP 1: Delete all submissions for problems in this subsection
            const problemIds = await Problem.find({ subsectionId: id }).distinct('_id');
            const submissionDeleteResult = await Submission.deleteMany({ problemId: { $in: problemIds } });
            console.log(`[CASCADE DELETE] Deleted ${submissionDeleteResult.deletedCount} submissions`);

            // STEP 2: Delete all problems in this subsection
            const problemDeleteResult = await Problem.deleteMany({ subsectionId: id });
            console.log(`[CASCADE DELETE] Deleted ${problemDeleteResult.deletedCount} problems`);

            // STEP 3: Remove subsection from section
            await Section.findByIdAndUpdate(
                subSection.sectionId,
                { $pull: { subsections: id } }
            );

            // STEP 4: Delete the subsection
            await SubSection.findByIdAndDelete(id);
            console.log(`[CASCADE DELETE] Deleted subsection ${id}`);

            logger.logActivity(req.user.id, 'subsection_deleted', 'subsection', { 
                subsectionId: id,
                deletedProblems: problemDeleteResult.deletedCount,
                deletedSubmissions: submissionDeleteResult.deletedCount
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED,
                data: {
                    deletedProblems: problemDeleteResult.deletedCount,
                    deletedSubmissions: submissionDeleteResult.deletedCount
                }
            });
        } catch (error) {
            console.error('[CASCADE DELETE] Error:', error);
            next(error);
        }
    }
}

module.exports = new SubSectionController();
