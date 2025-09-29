import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import adminApi from '../../api/adminApi';
import {
  FaUsers,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaCode,
  FaUserShield,
  FaCrown,
  FaChartLine,
  FaUserPlus,
  FaBook,
 FaChartBar ,
  FaEye,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaStar,
  FaArrowRight,
  FaUserCog,
  FaGraduationCap,
  FaLaptopCode
} from 'react-icons/fa';
import {
  HiSparkles,
  HiLightningBolt,
  HiTrendingUp,
  HiUserGroup,
  HiAcademicCap,
  HiChartBar,
  HiCube,
  HiBeaker,
  HiBadgeCheck,
  HiClock,
  HiMail
} from 'react-icons/hi';
import {
  MdDashboard,
  MdAdminPanelSettings,
  MdTrendingUp,
  MdPeople,
  MdSchool,
  MdAnalytics
} from 'react-icons/md';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    studentsCount: 0,
    menteesCount: 0,
    developersCount: 0,
    adminsCount: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch recent users
      const usersResponse = await adminApi.listUsers({ limit: 5, sort: '-createdAt' });
      if (usersResponse.success) {
        setRecentUsers(usersResponse.data.users);
        setStats(prev => ({
          ...prev,
          totalUsers: usersResponse.data.pagination.total
        }));
      }

      // Fetch users by role to get counts
      const roles = ['Student', 'Mentee', 'Developer', 'Admin'];
      const roleCounts = {};
      
      for (const role of roles) {
        const roleResponse = await adminApi.listUsers({ role, limit: 1 });
        if (roleResponse.success) {
          roleCounts[`${role.toLowerCase()}sCount`] = roleResponse.data.pagination.total;
        }
      }

      setStats(prev => ({ ...prev, ...roleCounts }));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <FaCrown className="text-red-500" />;
      case 'Developer': return <FaLaptopCode className="text-blue-500" />;
      case 'Mentee': return <FaUserGraduate className="text-green-500" />;
      default: return <FaGraduationCap className="text-purple-500" />;
    }
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'Admin': return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 dark:from-red-900/30 dark:to-pink-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      case 'Developer': return 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 dark:from-blue-900/30 dark:to-cyan-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
      case 'Mentee': return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      default: return 'bg-gradient-to-r from-purple-100 to-violet-100 text-purple-800 dark:from-purple-900/30 dark:to-violet-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse space-y-8">
          <div className="bg-gradient-to-r from-violet-200 to-purple-200 dark:from-violet-800 dark:to-purple-800 h-12 rounded-2xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-2xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/50 dark:to-purple-900/50 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 rounded-3xl p-8 border border-violet-200 dark:border-violet-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 rounded-2xl shadow-2xl">
              <MdAdminPanelSettings className="text-3xl text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-violet-700 dark:text-violet-300 mt-2 flex items-center space-x-2">
                <HiSparkles className="text-lg" />
                <span>Welcome back, <strong>{user?.name}</strong>! Here's your platform overview.</span>
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-2 text-sm text-violet-600 dark:text-violet-400">
            <HiClock />
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-violet-100 dark:border-violet-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-violet-500 to-purple-600">
            <div className="flex items-center justify-between text-white">
              <div>
                <FaUsers className="text-3xl mb-2 opacity-80" />
                <div className="text-xs font-medium opacity-90">Total Users</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                <HiTrendingUp className="text-xl opacity-80 ml-auto" />
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20">
            <div className="flex items-center justify-between text-xs text-violet-700 dark:text-violet-300">
              <span>Platform Growth</span>
              <span className="font-semibold">+12.5%</span>
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-green-100 dark:border-green-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-600">
            <div className="flex items-center justify-between text-white">
              <div>
                <FaGraduationCap className="text-3xl mb-2 opacity-80" />
                <div className="text-xs font-medium opacity-90">Students</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{stats.studentsCount.toLocaleString()}</div>
                <HiAcademicCap className="text-xl opacity-80 ml-auto" />
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <div className="flex items-center justify-between text-xs text-green-700 dark:text-green-300">
              <span>Learning Progress</span>
              <span className="font-semibold">+8.3%</span>
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-blue-100 dark:border-blue-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-blue-500 to-cyan-600">
            <div className="flex items-center justify-between text-white">
              <div>
                <FaUserGraduate className="text-3xl mb-2 opacity-80" />
                <div className="text-xs font-medium opacity-90">Mentees</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{stats.menteesCount.toLocaleString()}</div>
                <HiUserGroup className="text-xl opacity-80 ml-auto" />
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
            <div className="flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
              <span>Mentorship Active</span>
              <span className="font-semibold">+15.7%</span>
            </div>
          </div>
        </div>

        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-orange-100 dark:border-orange-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-orange-500 to-red-600">
            <div className="flex items-center justify-between text-white">
              <div>
                <FaLaptopCode className="text-3xl mb-2 opacity-80" />
                <div className="text-xs font-medium opacity-90">Developers</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">{stats.developersCount.toLocaleString()}</div>
                <HiLightningBolt className="text-xl opacity-80 ml-auto" />
              </div>
            </div>
          </div>
          <div className="px-6 py-3 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
            <div className="flex items-center justify-between text-xs text-orange-700 dark:text-orange-300">
              <span>Active Coders</span>
              <span className="font-semibold">+22.1%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-violet-100 dark:border-violet-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-violet-500 to-purple-600 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <FaUserCog className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold">User Management</h3>
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Manage users, create accounts, and handle permissions across the platform.
            </p>
            <a 
              href="/admin/users" 
              className="group/btn inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 w-full justify-center"
            >
              <FaUsers />
              <span>Manage Users</span>
              <FaArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
        
        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-blue-100 dark:border-blue-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-blue-500 to-cyan-600 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <FaBook className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold">Course Management</h3>
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create and manage courses, sections, and comprehensive learning paths.
            </p>
            <a 
              href="/admin/courses" 
              className="group/btn inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 w-full justify-center"
            >
              <HiAcademicCap />
              <span>Manage Courses</span>
              <FaArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
        
        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-green-100 dark:border-green-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <MdAnalytics className="text-2xl" />
              </div>
              <h3 className="text-xl font-bold">Platform Analytics</h3>
            </div>
          </div>
          <div className="p-6">
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              View detailed analytics and comprehensive platform performance metrics.
            </p>
            <a 
              href="/admin/analytics" 
              className="group/btn inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 w-full justify-center"
            >
              <HiChartBar />
              <span>View Analytics</span>
              <FaArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </div>

      {/* Enhanced Recent Users */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
                <HiUserGroup className="text-xl text-white" />
              </div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                Recent Users
              </h3>
            </div>
            <a 
              href="/admin/users" 
              className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <FaEye />
              <span>View All</span>
            </a>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-violet-50 dark:from-gray-800 dark:to-violet-900/20">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                  <div className="flex items-center space-x-2">
                    <FaUsers />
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
                    <FaCalendarAlt />
                    <span>Joined</span>
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">
                  <div className="flex items-center space-x-2">
                    <FaCheckCircle />
                    <span>Status</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
              {recentUsers.map((user, index) => (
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
                    <span className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeStyle(user.role)}`}>
                      {getRoleIcon(user.role)}
                      <span>{user.role}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <FaStar className="text-yellow-500" />
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        {(user.xp || 0).toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <FaCalendarAlt className="text-xs" />
                      <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold ${
                      user.isVerified 
                        ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' 
                        : 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 dark:from-yellow-900/30 dark:to-orange-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800'
                    }`}>
                      {user.isVerified ? <HiBadgeCheck /> : <HiClock />}
                      <span>{user.isVerified ? 'Verified' : 'Pending'}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stats Footer */}
      <div className="bg-gradient-to-r from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 rounded-2xl p-6 border border-violet-200 dark:border-violet-800">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="space-y-2">
            <div className="text-2xl font-bold text-violet-600">
              {((stats.studentsCount / stats.totalUsers) * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-violet-700 dark:text-violet-300">Student Percentage</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-purple-600">
              {stats.adminsCount}
            </div>
            <div className="text-sm text-purple-700 dark:text-purple-300">Active Admins</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-indigo-600">
              {new Date().getFullYear()}
            </div>
            <div className="text-sm text-indigo-700 dark:text-indigo-300">Platform Year</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
