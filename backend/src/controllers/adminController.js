const User = require('../models/User');
// const User = require('../models/User');       // <-- REQUIRED!
const { HTTP_STATUS ,PAGINATION} = require('../utils/constants');


class AdminController {
  
  // Create user (Admin only)
  async createUser(req, res, next) {
    try {
      const { name, email, password, role } = req.body;


      // Ensure unique email
      const exists = await User.findOne({ email });
      if (exists) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          message: 'User already exists with this email',
        });
      }


      // Create user (password will hash via pre-save)
      const user = new User({
        name,
        email,
        password,
        role,
        isVerified: true, // Admin-created accounts are typically verified
      });
      await user.save();


      const safe = user.toObject();
      delete safe.password;
      delete safe.otp;


      return res.status(HTTP_STATUS.CREATED).json({
        success: true,
        message: 'User created successfully',
        data: { user: safe },
      });
    } catch (err) {
      next(err);
    }
  }


  // List/search users (Admin only)
  async listUsers(req, res, next) {
    try {
      let {
        page = PAGINATION.DEFAULT_PAGE,
        limit = PAGINATION.DEFAULT_LIMIT,
        search = '',
        role = '',
        sort = '-createdAt',
      } = req.query;


      page = parseInt(page, 10);
      limit = Math.min(parseInt(limit, 10), PAGINATION.MAX_LIMIT);


      const filter = {};
if (role) filter.role = role;
if (search) {
  filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } }
  ];
}



      const query = User.find(filter).select('-password -otp');


      // Sorting
      if (sort) {
        query.sort(sort);
      }


      // Pagination
      const [users, total] = await Promise.all([
        query.skip((page - 1) * limit).limit(limit),
        User.countDocuments(filter),
      ]);


      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Users retrieved successfully',
        data: {
          users,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }


  // Delete user (Admin only)
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;


      const user = await User.findById(id);
      if (!user) {
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: 'User not found',
        });
      }


      // Prevent self-delete via admin route if desired
      if (req.user && String(req.user._id) === String(id)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: 'You cannot delete your own account via admin route',
        });
      }


      // Optional: cleanup avatar in Cloudinary if you want here as well,
      // but your userController.deleteAccount already does it for self-delete.
      // If needed, uncomment and inject cloudinaryService:
      // if (user.avatar?.public_id) {
      //   await cloudinaryService.deleteFile(user.avatar.public_id);
      // }


      await User.findByIdAndDelete(id);


      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  }
}


module.exports = new AdminController();