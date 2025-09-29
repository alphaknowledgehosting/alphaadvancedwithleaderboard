import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FaCode, 
  FaUsers, 
  FaBookOpen, 
  FaRocket, 
  FaTrophy, 
  FaChartLine,
  FaArrowRight,
  FaStar,
  FaGraduationCap,
  FaBrain,
  FaLightbulb
} from 'react-icons/fa';
import { 
  MdDashboard, 
  MdTimeline, 
  MdVerifiedUser,
  MdTrendingUp
} from 'react-icons/md';
import { HiSparkles } from 'react-icons/hi';


const HomePage = () => {
  const { isAuthenticated, user, getDashboardByRole } = useAuth(); 


  const features = [
    {
      icon: <FaBrain className="text-4xl mb-4 text-purple-600" />,
      title: 'AI-Powered Problem Solving',
      description: 'Practice with 1000+ coding challenges featuring real-time execution, intelligent hints, and personalized difficulty progression.',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: <FaUsers className="text-4xl mb-4 text-blue-600" />,
      title: 'Expert Mentorship',
      description: 'Get 1-on-1 guidance from industry professionals who provide personalized feedback and career advice.',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <FaBookOpen className="text-4xl mb-4 text-green-600" />,
      title: 'Structured Learning Paths',
      description: 'Follow comprehensive curricula designed by top educators, from basics to advanced topics.',
      gradient: 'from-green-500 to-teal-500'
    }
  ];


  const stats = [
    { number: '1000+', label: 'Coding Problems', icon: <FaCode /> },
    { number: '50+', label: 'Expert Mentors', icon: <FaUsers /> },
    { number: '100+', label: 'Learning Paths', icon: <FaBookOpen /> },
    { number: '10k+', label: 'Active Learners', icon: <FaGraduationCap /> }
  ];


  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Engineer at Google',
      content: 'Alpha Knowledge transformed my coding skills. The mentorship program was invaluable!',
      rating: 5
    },
    {
      name: 'Marcus Johnson',
      role: 'CS Student at MIT',
      content: 'The structured learning paths helped me ace my technical interviews.',
      rating: 5
    },
    {
      name: 'Priya Patel',
      role: 'Full Stack Developer',
      content: 'Best platform for practicing algorithms and data structures.',
      rating: 5
    }
  ];


  const getRoleDashboard = () => {
    if (!user) return '/home';
    return getDashboardByRole ? getDashboardByRole(user.role) : `/${user.role}/dashboard`;
  };


  const getRoleDescription = (role) => {
    switch (role?.toLowerCase()) {
      case 'student':
        return 'Continue your learning journey and master new concepts';
      case 'mentee':
        return 'Manage your mentorship groups and track student progress';
      case 'admin':
      case 'developer':
        return 'Oversee platform operations and create learning content';
      default:
        return 'Explore our comprehensive learning platform';
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
      {/* Enhanced Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white py-24 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full animate-pulse"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-yellow-300 rounded-full animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-pink-300 rounded-full animate-ping"></div>
          <div className="absolute bottom-40 right-1/3 w-8 h-8 bg-green-300 rounded-full animate-pulse"></div>
          <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-full animate-spin-slow"></div>
        </div>


        <div className="relative max-w-7xl mx-auto px-4 text-center">
          {/* Logo and brand */}
          {/* Logo and brand */}
<div className="flex items-center justify-center mb-8 animate-fade-in-up">
  <div className="flex items-center justify-center mr-4">
    <img 
      src="/logo.png" 
      alt="Alpha Knowledge Logo" 
      className="w-[120px] h-[120px] object-contain animate-pulse-slow hover:animate-none transition-all duration-300 transform hover:scale-110" 
    />
  </div>
  <div className="text-left">
    <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-white via-blue-100 to-cyan-100 bg-clip-text text-transparent animate-text-shimmer">
      Alpha Knowledge
    </h1>
    <p className="text-lg text-blue-100 animate-fade-in-delayed">Advanced Learning Platform</p>
  </div>
</div>



          <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight animate-slide-up">
            Master Computer Science with
            <span className="block bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 bg-clip-text text-transparent animate-text-glow">
              Next-Gen Learning
            </span>
          </h2>
          
          <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto text-blue-100 leading-relaxed animate-fade-in-up-delayed">
            The ultimate CS education platform combining AI-powered problem-solving, expert mentorship, and personalized learning paths.
          </p>
          
          {!isAuthenticated ? (
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6 animate-bounce-in">
              <a 
                href="/register" 
                className="group bg-white text-purple-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center animate-pulse-glow"
              >
                <HiSparkles className="mr-2 group-hover:animate-spin transition-transform duration-300" />
                Get Started Free
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </a>
              <a 
                href="/login" 
                className="group border-2 border-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-purple-600 transition-all duration-300 transform hover:scale-105 backdrop-blur-sm bg-white/10 flex items-center justify-center"
              >
                <MdVerifiedUser className="mr-2" />
                Sign In
              </a>
            </div>
          ) : (
            <div className="flex justify-center animate-bounce-in">
              <a 
                href={getRoleDashboard()} 
                className="group bg-white text-purple-600 px-10 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center animate-pulse-glow"
              >
                <MdDashboard className="mr-2" />
                Go to Dashboard
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </a>
            </div>
          )}
        </div>
      </section>


      {/* Enhanced Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Everything You Need to Excel
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Our comprehensive platform provides all the tools and resources for your computer science journey
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group relative bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700 overflow-hidden animate-slide-up-stagger"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                {/* Gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                
                <div className="relative z-10 text-center">
                  <div className="mb-6 transform group-hover:scale-110 transition-transform duration-300 group-hover:animate-bounce">
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                  
                  {/* Learn more button */}
                  <div className="mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button className="text-purple-600 dark:text-purple-400 font-semibold hover:underline flex items-center justify-center w-full">
                      Learn More <FaArrowRight className="ml-2 text-sm transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Enhanced Stats Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 animate-fade-in-up">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Trusted by Thousands of Learners
            </h2>
            <p className="text-blue-100 text-lg">Join our growing community of successful developers</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="text-center group animate-count-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 hover:rotate-1">
                  <div className="text-white mb-3 flex justify-center text-3xl group-hover:scale-110 transition-transform group-hover:animate-pulse">
                    {stat.icon}
                  </div>
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:text-yellow-300 transition-colors animate-number-glow">
                    {stat.number}
                  </div>
                  <div className="text-blue-100 font-medium">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Testimonials Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              What Our Learners Say
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Success stories from our community
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 dark:border-gray-700 animate-slide-up-stagger hover:animate-pulse-subtle"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="text-yellow-400 text-lg animate-twinkle" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-6 italic leading-relaxed">
                  "{testimonial.content}"
                </p>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Enhanced User Dashboard Preview */}
      {isAuthenticated && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Welcome back, <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent animate-text-shimmer">{user?.name}!</span>
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                {getRoleDescription(user?.role)}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* XP Card */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transform hover:scale-105 transition-all duration-300 animate-slide-up-stagger hover:animate-pulse-glow">
                <div className="flex items-center mb-4">
                  <FaTrophy className="text-2xl text-yellow-500 mr-3 animate-bounce-subtle" />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your XP</h3>
                </div>
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2 animate-number-count">
                  {user?.xp || 0}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Experience Points</p>
                <div className="mt-4 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-full h-2 transition-all duration-500 animate-progress-fill"
                    style={{ width: `${((user?.xp || 0) % 100)}%` }}
                  ></div>
                </div>
              </div>


              {/* Level Card */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transform hover:scale-105 transition-all duration-300 animate-slide-up-stagger hover:animate-pulse-glow" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-center mb-4">
                  <MdTrendingUp className="text-2xl text-green-500 mr-3 animate-bounce-subtle" style={{ animationDelay: '0.1s' }} />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Level</h3>
                </div>
                <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-teal-500 bg-clip-text text-transparent mb-2 animate-number-count">
                  {Math.floor((user?.xp || 0) / 100) + 1}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {100 - ((user?.xp || 0) % 100)} XP to next level
                </p>
              </div>


              {/* Role Card */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transform hover:scale-105 transition-all duration-300 animate-slide-up-stagger hover:animate-pulse-glow" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center mb-4">
                  <MdVerifiedUser className="text-2xl text-blue-500 mr-3 animate-bounce-subtle" style={{ animationDelay: '0.2s' }} />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Role</h3>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2 capitalize">
                  {user?.role}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Access Level
                </p>
              </div>


              {/* Quick Actions Card */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transform hover:scale-105 transition-all duration-300 animate-slide-up-stagger hover:animate-pulse-glow" style={{ animationDelay: '0.3s' }}>
                <div className="flex items-center mb-4">
                  <FaRocket className="text-2xl text-purple-500 mr-3 animate-bounce-subtle" style={{ animationDelay: '0.3s' }} />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Quick Actions</h3>
                </div>
                <div className="space-y-3">
                  <a 
                    href="/problems" 
                    className="flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors group"
                  >
                    <FaCode className="mr-2" />
                    Solve Problems
                    <FaArrowRight className="ml-auto text-sm group-hover:translate-x-1 transition-transform" />
                  </a>
                  <a 
                    href="/courses" 
                    className="flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors group"
                  >
                    <FaBookOpen className="mr-2" />
                    Browse Courses
                    <FaArrowRight className="ml-auto text-sm group-hover:translate-x-1 transition-transform" />
                  </a>
                  <a 
                    href="/leaderboard" 
                    className="flex items-center text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 transition-colors group"
                  >
                    <FaTrophy className="mr-2" />
                    Leaderboard
                    <FaArrowRight className="ml-auto text-sm group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            </div>


            {/* CTA to Dashboard */}
            <div className="text-center mt-12">
              <a 
                href={getRoleDashboard()}
                className="inline-flex items-center bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-xl animate-pulse-glow"
              >
                <MdDashboard className="mr-2" />
                Open Full Dashboard
                <FaArrowRight className="ml-2" />
              </a>
            </div>
          </div>
        </section>
      )}


      {/* Call to Action Section */}
      {!isAuthenticated && (
        <section className="py-20 bg-gradient-to-r from-gray-900 to-blue-900">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 animate-fade-in-up">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-blue-100 mb-8 animate-fade-in-up-delayed">
              Join thousands of learners who are already mastering computer science with Alpha Knowledge
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6 animate-bounce-in">
              <a 
                href="/register" 
                className="group bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center animate-pulse-glow"
              >
                <FaGraduationCap className="mr-2" />
                Start Learning Today
                <HiSparkles className="ml-2 group-hover:animate-spin" />
              </a>
              <a 
                href="/problems" 
                className="group border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
              >
                <FaLightbulb className="mr-2" />
                Try Sample Problems
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};


export default HomePage;
