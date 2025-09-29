import React from 'react';
import { 
  FaGithub, 
  FaTwitter, 
  FaLinkedin, 
  FaDiscord,
  FaHeart,
  FaShieldAlt,
  FaFileContract,
  FaLifeRing
} from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';


const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 animate-fade-in-up">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section with your logo */}
          <div className="col-span-1 md:col-span-2">
  <div className="flex items-center space-x-3 mb-4 animate-slide-in-left">
    <div className="flex items-center justify-center group">
      <img 
        src="/logo.png" 
        alt="Alpha Knowledge Logo" 
        className="w-[60px] h-[60px] object-contain transition-all duration-300 group-hover:scale-110 animate-pulse-subtle drop-shadow-md group-hover:drop-shadow-lg" 
      />
    </div>
    <div>
      <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
        Alpha Knowledge
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 animate-fade-in-delayed">
        Advanced Learning Platform
      </p>
    </div>
  </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 max-w-md animate-slide-in-left" style={{ animationDelay: '0.2s' }}>
              Empowering developers and students with comprehensive coding challenges, 
              interactive courses, and personalized learning experiences.
            </p>
            
            {/* Enhanced Social Links with animations */}
            <div className="flex space-x-4">
              {[
                { icon: FaGithub, href: "https://github.com", color: "text-gray-700", hoverColor: "hover:text-purple-600 dark:hover:text-purple-400", title: "GitHub" },
                { icon: FaTwitter, href: "https://twitter.com", color: "text-gray-400", hoverColor: "hover:text-blue-500 dark:hover:text-blue-400", title: "Twitter" },
                { icon: FaLinkedin, href: "https://linkedin.com", color: "text-gray-400", hoverColor: "hover:text-blue-700 dark:hover:text-blue-400", title: "LinkedIn" },
                { icon: FaDiscord, href: "https://discord.com", color: "text-gray-400", hoverColor: "hover:text-indigo-600 dark:hover:text-indigo-400", title: "Discord Community" },
                { icon: MdEmail, href: "mailto:support@alphaknowledge.com", color: "text-gray-400", hoverColor: "hover:text-green-600 dark:hover:text-green-400", title: "Email Us" }
              ].map((social, index) => {
                const IconComponent = social.icon;
                return (
                  <a 
                    key={index}
                    href={social.href}
                    target={social.href.startsWith('mailto:') ? '_self' : '_blank'}
                    rel={social.href.startsWith('mailto:') ? '' : 'noopener noreferrer'}
                    className={`${social.color} ${social.hoverColor} transition-all duration-300 transform hover:scale-125 hover:-translate-y-1 animate-bounce-in`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                    title={social.title}
                  >
                    <IconComponent className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
          
          {/* Quick Links with animations */}
          <div className="animate-slide-in-up" style={{ animationDelay: '0.3s' }}>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2">
              {[
                { name: 'Problems', href: '/problems' },
                { name: 'Courses', href: '/courses' },
                { name: 'Leaderboard', href: '/leaderboard' },
                { name: 'Practice', href: '/practice' },
                { name: 'Contests', href: '/contests' }
              ].map((item, index) => (
                <li key={item.name} className="animate-fade-in-right" style={{ animationDelay: `${0.4 + index * 0.05}s` }}>
                  <a 
                    href={item.href}
                    className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200 text-sm transform hover:translate-x-1 hover:font-medium inline-block"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Support Links with animations */}
          <div className="animate-slide-in-up" style={{ animationDelay: '0.4s' }}>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
              Support
            </h4>
            <ul className="space-y-2">
              {[
                { name: 'Help Center', href: '/help', icon: FaLifeRing },
                { name: 'Privacy Policy', href: '/privacy', icon: FaShieldAlt },
                { name: 'Terms of Service', href: '/terms', icon: FaFileContract },
                { name: 'Contact Us', href: '/contact', icon: MdEmail },
                { name: 'Status', href: '/status' }
              ].map((item, index) => (
                <li key={item.name} className="animate-fade-in-right" style={{ animationDelay: `${0.5 + index * 0.05}s` }}>
                  <a 
                    href={item.href}
                    className="text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200 text-sm flex items-center group transform hover:translate-x-1"
                  >
                    {item.icon && <item.icon className="w-3 h-3 mr-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:animate-bounce" />}
                    <span className="group-hover:font-medium">{item.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      
     
    </footer>
  );
};

export default Footer;
