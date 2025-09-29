const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const userRole = req.user.role;
        
        // Convert single role to array for consistency
        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
        
        if (!roles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role(s): ${roles.join(', ')}`
            });
        }

        next();
    };
};

// Specific role middlewares for convenience
const adminOnly = roleMiddleware(['Admin']);
const adminOrDeveloper = roleMiddleware(['Admin', 'Developer']);
const menteeOnly = roleMiddleware(['Mentee']);
const studentOrAbove = roleMiddleware(['Student', 'Mentee', 'Developer', 'Admin']);

// Check if user is owner or has elevated privileges
const ownerOrElevated = (getOwnerId) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const userRole = req.user.role;
        const userId = req.user._id.toString();

        // Admins and Developers can access everything
        if (['Admin', 'Developer'].includes(userRole)) {
            return next();
        }

        // Get owner ID from the resource
        const ownerId = await getOwnerId(req);
        
        if (userId === ownerId.toString()) {
            return next();
        }

        return res.status(403).json({
            success: false,
            message: 'Access denied. You can only access your own resources.'
        });
    };
};

module.exports = {
    roleMiddleware,
    adminOnly,
    adminOrDeveloper,
    menteeOnly,
    studentOrAbove,
    ownerOrElevated
};
