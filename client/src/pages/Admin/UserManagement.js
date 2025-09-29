import React, { useState, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import adminApi from '../../api/adminApi';
import {
  FaUsers,
  FaUserPlus,
  FaUserCog,
  FaUserShield,
  FaUserGraduate,
  FaLaptopCode,
  FaCrown,
  FaSearch,
  FaFilter,
  FaSort,
  FaTrash,
  FaEdit,
  FaCog,
  FaEye,
  FaTimes,
  FaSave,
  FaChevronLeft,
  FaChevronRight,
  FaStar,
  FaCheckCircle,
  FaClock,
  FaCalendarAlt,
  FaEnvelope,
  FaUser,
  FaLock,
  FaShieldAlt ,
  FaUserTag
} from 'react-icons/fa';
import {
  HiSparkles,
  HiLightningBolt,
  HiUserGroup,
  HiAcademicCap,
  HiBadgeCheck,
  HiClock,
  HiMail,
  HiUser,
  HiKey,
  
  HiViewList,
  HiFilter,
  HiSortAscending
} from 'react-icons/hi';
import {
  MdAdminPanelSettings,
  MdPeople,
  MdPersonAdd,
  MdEdit,
  MdDelete,
  MdVerifiedUser,
  MdPending,
  MdFilterList,
  MdSort,
  MdClose
} from 'react-icons/md';

const UserManagement = () => {
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    sort: '-createdAt'
  });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createUserData, setCreateUserData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Student'
  });
  const [createLoading, setCreateLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, pagination.limit, filters]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await adminApi.listUsers(params);
      if (response.success) {
        setUsers(response.data.users);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      showError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateLoading(true);

    try {
      const response = await adminApi.createUser(createUserData);
      if (response.success) {
        showSuccess('User created successfully!');
        setShowCreateModal(false);
        setCreateUserData({
          name: '',
          email: '',
          password: '',
          role: 'Student'
        });
        fetchUsers(); // Refresh the list
      }
    } catch (error) {
      showError(error.message || 'Failed to create user');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await adminApi.deleteUser(userId);
      if (response.success) {
        showWarning(`User "${userName}" has been deleted`);
        fetchUsers(); // Refresh the list
      }
    } catch (error) {
      showError(error.message || 'Failed to delete user');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <FaCrown className="text-red-500" />;
      case 'Developer': return <FaLaptopCode className="text-blue-500" />;
      case 'Mentee': return <FaUserGraduate className="text-green-500" />;
      case 'Student': return <HiAcademicCap className="text-purple-500" />;
      default: return <FaUser className="text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Admin': return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 dark:from-red-900/30 dark:to-pink-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      case 'Developer': return 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 dark:from-blue-900/30 dark:to-cyan-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
      case 'Mentee': return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'Student': return 'bg-gradient-to-r from-purple-100 to-violet-100 text-purple-800 dark:from-purple-900/30 dark:to-violet-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800';
      default: return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 dark:from-gray-900/30 dark:to-slate-900/30 dark:text-gray-300 border border-gray-200 dark:border-gray-800';
    }
  };

  const getStatusIcon = (isVerified) => {
    return isVerified ? <HiBadgeCheck className="text-green-500" /> : <HiClock className="text-yellow-500" />;
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 rounded-3xl p-8 border border-violet-200 dark:border-violet-800">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 rounded-2xl shadow-2xl">
              <MdPeople className="text-3xl text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                User Management
              </h1>
              <p className="text-violet-700 dark:text-violet-300 mt-2 flex items-center space-x-2">
                <HiUserGroup className="text-lg" />
                <span>Manage platform users, create accounts, and handle permissions</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="group inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <MdPersonAdd className="group-hover:animate-bounce" />
            <span>Create User</span>
          </button>
        </div>
      </div>

      {/* Enhanced Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
              <MdFilterList className="text-xl text-white" />
            </div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              Filter & Search Users
            </h2>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <FaSearch />
                <span>Search Users</span>
              </label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                  placeholder="Search by name or email..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <FaUserTag />
                <span>Filter by Role</span>
              </label>
              <div className="relative">
                <HiUserGroup className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                  value={filters.role}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                >
                  <option value="">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Developer">Developer</option>
                  <option value="Mentee">Mentee</option>
                  <option value="Student">Student</option>
                </select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <HiSortAscending />
                <span>Sort By</span>
              </label>
              <div className="relative">
                <MdSort className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                  value={filters.sort}
                  onChange={(e) => handleFilterChange('sort', e.target.value)}
                >
                  <option value="-createdAt">Newest First</option>
                  <option value="createdAt">Oldest First</option>
                  <option value="name">Name A-Z</option>
                  <option value="-name">Name Z-A</option>
                  <option value="-xp">Highest XP</option>
                  <option value="xp">Lowest XP</option>
                </select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <HiViewList />
                <span>Items per Page</span>
              </label>
              <div className="relative">
                <HiViewList className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                  value={pagination.limit}
                  onChange={(e) => setPagination(prev => ({ 
                    ...prev, 
                    limit: parseInt(e.target.value),
                    page: 1 
                  }))}
                >
                  <option value={10}>10 users</option>
                  <option value={25}>25 users</option>
                  <option value={50}>50 users</option>
                  <option value={100}>100 users</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Users Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-violet-700 dark:text-violet-300 font-medium">Loading users...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <FaUser />
                        <span>User</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <FaUserShield />
                        <span>Role</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <FaStar />
                        <span>XP</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <FaCheckCircle />
                        <span>Status</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <FaCalendarAlt />
                        <span>Joined</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <FaCog />
                        <span>Actions</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
                  {users.map((user, index) => (
                    <tr key={user._id} className="hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <img
                              className="h-12 w-12 rounded-xl object-cover border-2 border-violet-200 dark:border-violet-700"
                              src={user.avatar?.url || '/default-avatar.png'}
                              alt=""
                            />
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full flex items-center justify-center">
                              {getRoleIcon(user.role)}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                              <span>{user.name}</span>
                              {index === 0 && <HiSparkles className="text-violet-500" />}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center space-x-1">
                              <HiMail className="text-xs" />
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(user.role)}`}>
                          {getRoleIcon(user.role)}
                          <span>{user.role}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className="p-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-lg">
                            <FaStar className="text-yellow-600 dark:text-yellow-400" />
                          </div>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {(user.xp || 0).toLocaleString()} XP
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold ${
                          user.isVerified 
                            ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' 
                            : 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 dark:from-yellow-900/30 dark:to-orange-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800'
                        }`}>
                          {getStatusIcon(user.isVerified)}
                          <span>{user.isVerified ? 'Verified' : 'Pending'}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                          <FaCalendarAlt className="text-xs" />
                          <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleDeleteUser(user._id, user.name)}
                            className="group p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                            title="Delete user"
                          >
                            <MdDelete className="text-lg group-hover:animate-bounce" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Enhanced Pagination */}
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 px-6 py-4 border-t border-violet-100 dark:border-violet-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-violet-700 dark:text-violet-300">
                  <HiUserGroup />
                  <span>
                    Showing{' '}
                    <span className="font-bold">
                      {((pagination.page - 1) * pagination.limit) + 1}
                    </span>{' '}
                    to{' '}
                    <span className="font-bold">
                      {Math.min(pagination.page * pagination.limit, pagination.total)}
                    </span>{' '}
                    of{' '}
                    <span className="font-bold">{pagination.total}</span>{' '}
                    users
                  </span>
                </div>
                {pagination.pages > 1 && (
                  <nav className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-violet-200 dark:border-violet-700 p-1">
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page <= 1}
                        className="inline-flex items-center space-x-2 px-3 py-2 text-sm font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <FaChevronLeft />
                        <span>Previous</span>
                      </button>
                      
                      <div className="flex space-x-1">
                        {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                          const page = i + 1;
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                                page === pagination.page
                                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg'
                                  : 'text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        })}
                      </div>
                      
                      <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page >= pagination.pages}
                        className="inline-flex items-center space-x-2 px-3 py-2 text-sm font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <span>Next</span>
                        <FaChevronRight />
                      </button>
                    </div>
                  </nav>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Enhanced Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-violet-200 dark:border-violet-700 w-full max-w-md mx-auto transform transition-all">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
                    <MdPersonAdd className="text-xl text-white" />
                  </div>
                  <h3 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                    Create New User
                  </h3>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
                >
                  <MdClose className="text-xl" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCreateUser} className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                  <HiUser />
                  <span>Full Name</span>
                </label>
                <div className="relative">
                  <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                    placeholder="Enter full name..."
                    value={createUserData.name}
                    onChange={(e) => setCreateUserData({
                      ...createUserData,
                      name: e.target.value
                    })}
                    required
                    maxLength={50}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                  <HiMail />
                  <span>Email Address</span>
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                    placeholder="Enter email address..."
                    value={createUserData.email}
                    onChange={(e) => setCreateUserData({
                      ...createUserData,
                      email: e.target.value
                    })}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                  <HiKey />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                    placeholder="Enter password..."
                    value={createUserData.password}
                    onChange={(e) => setCreateUserData({
                      ...createUserData,
                      password: e.target.value
                    })}
                    required
                    minLength={6}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                  <FaShieldAlt  />
                  <span>User Role</span>
                </label>
                <div className="relative">
                  <FaUserTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                    value={createUserData.role}
                    onChange={(e) => setCreateUserData({
                      ...createUserData,
                      role: e.target.value
                    })}
                  >
                    <option value="Student">Student</option>
                    <option value="Mentee">Mentee</option>
                    <option value="Developer">Developer</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  {createLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <FaSave />
                      <span>Create User</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
