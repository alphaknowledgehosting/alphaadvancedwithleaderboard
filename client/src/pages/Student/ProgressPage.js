// UPDATED: Progress Page Component with FIXED loading states and optimized period switching
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import xpApi from '../../api/xpApi';
import problemApi from '../../api/problemApi';
import {
  FaTrophy,
  FaFire,
  FaCode,
  FaBullseye,
  FaCalendarDay,
  FaLightbulb,
  FaGift,
  FaChartLine,
  FaBookOpen,
  FaPuzzlePiece,
  FaStar,
  FaClock,
  FaArrowLeft,
  FaArrowRight,
  FaCheck,
  FaPlay,
  FaHome,
  FaUsers,
  FaGraduationCap,
  FaRocket,
  FaSync 
} from 'react-icons/fa';
import {
  MdTrendingUp,
  MdAccessTime,
  MdRefresh,
  MdCalendarToday,
  MdShowChart,
  MdTimeline
} from 'react-icons/md';
import {
  HiSparkles,
  HiLightningBolt,
  HiTrendingUp,
  HiAcademicCap,
  HiBookOpen,
  HiPuzzle,
  HiChartBar
} from 'react-icons/hi';

// XP Heatmap Calendar Component (shows monthly stats)
const XPHeatmapCalendar = ({ analyticsData, className = "" }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [hoveredDay, setHoveredDay] = useState(null);
  
  useEffect(() => {
    console.log('🗓️ Heatmap received analytics data:', {
      hasData: !!analyticsData,
      dailyXPCount: analyticsData?.dailyXP?.length || 0,
      sampleData: analyticsData?.dailyXP?.slice(0, 3)
    });
  }, [analyticsData]);
  
  const createHeatmapData = () => {
    const heatmapData = {};
    
    if (analyticsData && analyticsData.dailyXP) {
      analyticsData.dailyXP.forEach(day => {
        const xpValue = Math.max(0, day.positiveXP || day.totalXP || 0);
        
        heatmapData[day._id] = {
          xp: xpValue,
          totalXP: day.totalXP || 0,
          positiveXP: day.positiveXP || 0,
          activities: day.activities || 0,
          problemsSolved: day.problemsSolved || 0,
          hintsUsed: day.hintsUsed || 0,
          hasStreak: (day.problemsSolved || 0) > 0,
          intensity: getIntensityLevel(xpValue)
        };
      });
    }
    
    // Fill missing days for full year
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    oneYearAgo.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const currentDate = new Date(oneYearAgo);
    
    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (!heatmapData[dateStr]) {
        heatmapData[dateStr] = {
          xp: 0,
          totalXP: 0,
          positiveXP: 0,
          activities: 0,
          problemsSolved: 0,
          hintsUsed: 0,
          hasStreak: false,
          intensity: 0
        };
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return heatmapData;
  };
  
  const getIntensityLevel = (xp) => {
    if (!xp || xp === 0) return 0;
    if (xp <= 25) return 1;
    if (xp <= 75) return 2;
    if (xp <= 150) return 3;
    return 4;
  };

  const getIntensityColor = (level) => {
    const colors = {
      0: 'bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
      1: 'bg-green-200 dark:bg-green-900/60 border border-green-300 dark:border-green-800',
      2: 'bg-green-400 dark:bg-green-700 border border-green-500 dark:border-green-600',
      3: 'bg-green-600 dark:bg-green-600 border border-green-700 dark:border-green-500',
      4: 'bg-green-800 dark:bg-green-500 border border-green-900 dark:border-green-400'
    };
    return colors[level] || colors[0];
  };

  const generateCalendarDays = () => {
    const heatmapData = createHeatmapData();
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const currentDate = new Date(startDate);
    
    for (let week = 0; week < 6; week++) {
      const weekDays = [];
      for (let day = 0; day < 7; day++) {
        const dateStr = currentDate.toISOString().split('T')[0];
        const dayData = heatmapData[dateStr] || null;
        const isCurrentMonth = currentDate.getMonth() === month;
        const isToday = dateStr === new Date().toISOString().split('T')[0];
        
        weekDays.push({
          date: new Date(currentDate),
          dateStr,
          dayData,
          isCurrentMonth,
          isToday,
          hasStreak: dayData && dayData.problemsSolved > 0,
          xpEarned: dayData ? dayData.xp : 0,
          intensity: dayData ? dayData.intensity : 0
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
      }
      days.push(weekDays);
    }
    
    return days;
  };

  const navigateMonth = (direction) => {
    const newMonth = new Date(selectedMonth);
    newMonth.setMonth(newMonth.getMonth() + direction);
    setSelectedMonth(newMonth);
  };

  const calendarDays = generateCalendarDays();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calculate stats for the selected month only
  const monthStats = calendarDays.flat().reduce((acc, day) => {
    if (day.isCurrentMonth && day.dayData) {
      acc.totalXP += day.dayData.xp || 0;
      acc.problemsSolved += day.dayData.problemsSolved || 0;
      acc.activeDays += day.dayData.activities > 0 ? 1 : 0;
      acc.hintsUsed += day.dayData.hintsUsed || 0;
    }
    return acc;
  }, { totalXP: 0, problemsSolved: 0, activeDays: 0, hintsUsed: 0 });

  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigateMonth(-1)}
          className="group p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all duration-300 transform hover:scale-110"
        >
          <FaArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="text-center animate-fade-in">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center justify-center space-x-2">
            <MdCalendarToday className="text-purple-500" />
            <span>{monthNames[selectedMonth.getMonth()]} {selectedMonth.getFullYear()}</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            <span className="inline-flex items-center space-x-1">
              <FaPuzzlePiece className="text-green-500" />
              <span>{monthStats.problemsSolved} problems</span>
            </span>
            <span className="mx-2">•</span>
            <span className="inline-flex items-center space-x-1">
              <FaStar className="text-yellow-500" />
              <span>{monthStats.totalXP} XP</span>
            </span>
            <span className="mx-2">•</span>
            <span className="inline-flex items-center space-x-1">
              <FaCalendarDay className="text-blue-500" />
              <span>{monthStats.activeDays} active days</span>
            </span>
          </p>
        </div>
        <button
          onClick={() => navigateMonth(1)}
          className="group p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all duration-300 transform hover:scale-110"
        >
          <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <div key={`day-header-${index}`} className="text-xs font-medium text-gray-500 dark:text-gray-400 text-center p-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((week, weekIndex) =>
  week.map((day, dayIndex) => {
    const intensity = day.intensity;
    const intensityColor = getIntensityColor(intensity);
    
    return (
      <div
        key={day.dateStr}
        className={`
          w-4 h-4 text-xs cursor-pointer transition-all duration-300 rounded-sm
          ${intensityColor}
          ${day.isCurrentMonth ? 'opacity-100' : 'opacity-30'}
          ${day.isToday ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-gray-800 animate-pulse' : ''}
          ${day.hasStreak ? 'shadow-md animate-glow' : ''}
          hover:scale-125 hover:z-10 relative hover:ring-2 hover:ring-purple-400 dark:hover:ring-purple-500
        `}
        onMouseEnter={() => setHoveredDay(day)}
        onMouseLeave={() => setHoveredDay(null)}
        title={`${day.date.toLocaleDateString()}: ${day.dayData?.problemsSolved || 0} problems, ${day.dayData?.xp || 0} XP`}
      >
        {day.dayData?.problemsSolved > 2 && (
          <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold animate-bounce">
            {day.dayData.problemsSolved}
          </div>
        )}

        {/* 🔽 New floating tooltip inside each cell */}
        {hoveredDay?.dateStr === day.dateStr && (
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 z-50 w-56 bg-gray-900 dark:bg-gray-800 text-white text-sm rounded-xl shadow-2xl animate-fade-in-up border border-gray-700 p-3">
            <div className="font-semibold mb-2 flex items-center space-x-2">
              <FaCalendarDay className="text-blue-400" />
              <span>
                {hoveredDay.date.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between items-center">
                <span className="flex items-center space-x-2">
                  <FaPuzzlePiece className="text-green-400" />
                  <span>Problems solved:</span>
                </span>
                <span className="font-medium">{hoveredDay.dayData?.problemsSolved || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center space-x-2">
                  <FaStar className="text-yellow-400" />
                  <span>XP earned:</span>
                </span>
                <span className="font-medium text-green-400">+{hoveredDay.dayData?.xp || 0}</span>
              </div>
              {hoveredDay.dayData?.hintsUsed > 0 && (
                <div className="flex justify-between items-center">
                  <span className="flex items-center space-x-2">
                    <FaLightbulb className="text-red-400" />
                    <span>Hints used:</span>
                  </span>
                  <span className="font-medium text-red-400">{hoveredDay.dayData.hintsUsed}</span>
                </div>
              )}
              {hoveredDay.hasStreak && (
                <div className="text-orange-400 text-center mt-1 flex items-center justify-center space-x-2">
                  <FaFire className="animate-bounce" />
                  <span className="font-bold">Active day!</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  })
)}

      </div>

      <div className="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-400">
        <span className="flex items-center space-x-1">
          <span>Less</span>
        </span>
        <div className="flex items-center space-x-1">
          {[0, 1, 2, 3, 4].map(level => (
            <div
              key={`intensity-${level}`}
              className={`w-3 h-3 rounded-sm transition-all duration-300 hover:scale-125 ${getIntensityColor(level)}`}
              title={
                level === 0 ? 'No XP earned' : 
                level === 1 ? '1-25 XP' :
                level === 2 ? '26-75 XP' :
                level === 3 ? '76-150 XP' :
                '150+ XP'
              }
            />
          ))}
        </div>
        <span className="flex items-center space-x-1">
          <span>More</span>
        </span>
      </div>

      {/* {hoveredDay && (
        <div className="mt-3 p-4 bg-gray-900 dark:bg-gray-800 text-white text-sm rounded-xl shadow-2xl animate-fade-in-up border border-gray-700">
          <div className="font-semibold mb-2 flex items-center space-x-2">
            <FaCalendarDay className="text-blue-400" />
            <span>
              {hoveredDay.date.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="flex items-center space-x-2">
                <FaPuzzlePiece className="text-green-400" />
                <span>Problems solved:</span>
              </span>
              <span className="font-medium">{hoveredDay.dayData?.problemsSolved || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center space-x-2">
                <FaStar className="text-yellow-400" />
                <span>XP earned:</span>
              </span>
              <span className="font-medium text-green-400">+{hoveredDay.dayData?.xp || 0}</span>
            </div>
            {hoveredDay.dayData?.hintsUsed > 0 && (
              <div className="flex justify-between items-center">
                <span className="flex items-center space-x-2">
                  <FaLightbulb className="text-red-400" />
                  <span>Hints used:</span>
                </span>
                <span className="font-medium text-red-400">{hoveredDay.dayData.hintsUsed}</span>
              </div>
            )}
            {hoveredDay.hasStreak && (
              <div className="text-orange-400 text-center mt-3 flex items-center justify-center space-x-2">
                <FaFire className="animate-bounce" />
                <span className="font-bold">Active day!</span>
              </div>
            )}
          </div>
        </div>
      )} */}

      {/* Enhanced monthly stats */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-center mb-2">
            <FaPuzzlePiece className="text-2xl text-green-600 group-hover:animate-bounce" />
          </div>
          <div className="text-lg font-bold text-green-600">
            {monthStats.problemsSolved}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Problems This Month</div>
        </div>
        <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800 hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-center mb-2">
            <FaCalendarDay className="text-2xl text-orange-600 group-hover:animate-pulse" />
          </div>
          <div className="text-lg font-bold text-orange-600">
            {monthStats.activeDays}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Active Days</div>
        </div>
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 hover:shadow-md transition-all duration-300 group">
          <div className="flex items-center justify-center mb-2">
            <FaStar className="text-2xl text-blue-600 group-hover:animate-spin" />
          </div>
          <div className="text-lg font-bold text-blue-600">
            +{monthStats.totalXP}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">XP This Month</div>
        </div>
      </div>
    </div>
  );
};



// Progress chart with optimized loading and hover states
const XPProgressChart = ({ analytics, selectedPeriod, displayValues, isLoading = false }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  useEffect(() => {
    console.log('📈 Chart received analytics:', {
      hasData: !!analytics,
      dailyXPCount: analytics?.dailyXP?.length || 0,
      selectedPeriod,
      sampleData: analytics?.dailyXP?.slice(0, 3)
    });
  }, [analytics, selectedPeriod]);

  // Clear hover states when period changes or data changes
  useEffect(() => {
    setHoveredIndex(null);
  }, [selectedPeriod, analytics]);

  // Clear hover states when loading starts
  useEffect(() => {
    if (isLoading) {
      setHoveredIndex(null);
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-64 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 animate-pulse">
          <div className="flex items-end space-x-1 w-full h-full">
            {[...Array(selectedPeriod === '15d' ? 15 : 7)].map((_, i) => (
              <div
                key={i}
                className="flex-1 bg-gray-300 dark:bg-gray-600 rounded-t"
                style={{ 
                  height: `${Math.random() * 80 + 20}%`,
                  animationDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="text-center p-4 bg-gray-100 dark:bg-gray-700 rounded-xl animate-pulse">
              <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!analytics || !analytics.dailyXP || analytics.dailyXP.length === 0) {
    return (
      <div className="text-center py-12 animate-bounce-in">
        <div className="relative inline-block mb-6">
          <HiChartBar className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-xl animate-ping"></div>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No data yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Start solving problems to see your progress!
        </p>
        <a 
          href="/problems" 
          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          <FaPuzzlePiece className="mr-2" />
          Browse Problems
        </a>
      </div>
    );
  }

  const displayDays = selectedPeriod === '15d' ? 15 : 7;
  const chartData = analytics.dailyXP.slice(-displayDays);
  
  const allPositiveXP = chartData.map(d => Math.max(0, d.positiveXP || d.totalXP || 0));
  const maxXP = Math.max(...allPositiveXP, 1);
  
  // Calculate period-specific stats
  const periodStats = chartData.reduce((acc, day) => {
    const xpValue = Math.max(0, day.positiveXP || day.totalXP || 0);
    acc.totalXPInPeriod += xpValue;
    acc.problemsSolvedInPeriod += day.problemsSolved || 0;
    acc.hintsUsedInPeriod += day.hintsUsed || 0;
    acc.activeDaysInPeriod += (day.activities || 0) > 0 ? 1 : 0;
    return acc;
  }, {
    totalXPInPeriod: 0,
    problemsSolvedInPeriod: 0,
    hintsUsedInPeriod: 0,
    activeDaysInPeriod: 0
  });

  const handleMouseEnter = (index) => {
    setHoveredIndex(index);
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };
  
  return (
    <div className="space-y-6">
      <div 
        className="h-64 flex items-end bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 overflow-x-auto"
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex items-end space-x-1 w-full min-w-0">
          {chartData.map((day, index) => {
            const xpValue = Math.max(0, day.positiveXP || day.totalXP || 0);
            const heightPercentage = maxXP > 0 ? (xpValue / maxXP) * 100 : 0;
            const minHeight = xpValue > 0 ? 8 : 4;
            const finalHeight = xpValue > 0 ? Math.max(heightPercentage, minHeight) : 4;
            const isHovered = hoveredIndex === index;
            
            let barColor = 'bg-gray-200 dark:bg-gray-600';
            if (xpValue > 0) {
              if (day.problemsSolved > 0) {
                if (xpValue >= 200) barColor = 'bg-gradient-to-t from-green-800 to-green-600';
                else if (xpValue >= 100) barColor = 'bg-gradient-to-t from-green-600 to-green-400';
                else if (xpValue >= 50) barColor = 'bg-gradient-to-t from-green-500 to-green-300';
                else barColor = 'bg-gradient-to-t from-green-400 to-green-200';
              } else {
                barColor = 'bg-gradient-to-t from-blue-400 to-blue-200';
              }
            }
            
            return (
              <div 
                key={`chart-day-${selectedPeriod}-${index}`}
                className="flex-1 min-w-0 flex flex-col items-center group animate-slide-in-up" 
                style={{ animationDelay: `${index * 0.05}s` }}
                onMouseEnter={() => handleMouseEnter(index)}
              >
                <div className={`text-xs text-gray-500 mb-1 whitespace-nowrap transition-opacity duration-300 font-medium ${
                  isHovered ? 'opacity-100' : 'opacity-0'
                }`}>
                  {xpValue > 0 ? `+${xpValue}` : '0'}
                </div>
                
                <div className="relative w-full flex items-end" style={{ height: '200px' }}>
                  <div
                    className={`transition-all duration-500 w-full min-w-2 ${barColor} relative rounded-t-lg shadow-sm hover:shadow-md ${
                      isHovered ? 'scale-105' : ''
                    }`}
                    style={{ 
                      height: `${finalHeight}%`,
                      minHeight: xpValue > 0 ? '8px' : '4px'
                    }}
                  >
                    {day.problemsSolved > 0 && (
                      <div className="absolute -top-1 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 to-red-400 rounded-t shadow-sm animate-glow"></div>
                    )}
                    
                    {xpValue >= 100 && (
                      <div className="absolute top-1 left-1/2 transform -translate-x-1/2 text-white text-xs font-bold">
                        {xpValue}
                      </div>
                    )}
                  </div>
                  
                  {day.problemsSolved > 0 && (
                    <div className={`absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs font-bold text-green-600 transition-opacity duration-300 flex items-center space-x-1 ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    }`}>
                      <FaPuzzlePiece className="text-xs" />
                      <span>{day.problemsSolved}P</span>
                    </div>
                  )}
                </div>
                
                <div className="text-xs text-gray-500 mt-1 transform rotate-45 origin-left w-4">
                  {new Date(day._id).getDate()}
                </div>
                
                {isHovered && (
  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
    <div className="bg-gray-900/90 text-white text-xs rounded-md shadow-lg px-3 py-2 whitespace-nowrap max-w-[160px]">
      <div className="font-semibold flex items-center space-x-1 mb-1">
        <FaCalendarDay className="text-blue-400" />
        <span>{new Date(day._id).toLocaleDateString()}</span>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="flex items-center space-x-1">
            <FaStar className="text-yellow-400" />
            <span>XP:</span>
          </span>
          <span className="text-green-400 font-bold">+{xpValue}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="flex items-center space-x-1">
            <FaPuzzlePiece className="text-blue-400" />
            <span>Problems:</span>
          </span>
          <span className="text-blue-400 font-bold">{day.problemsSolved || 0}</span>
        </div>

        {day.hintsUsed > 0 && (
          <div className="flex justify-between items-center">
            <span className="flex items-center space-x-1">
              <FaLightbulb className="text-red-400" />
              <span>Hints:</span>
            </span>
            <span className="text-red-400 font-bold">{day.hintsUsed}</span>
          </div>
        )}

        {(day.problemsSolved || 0) > 0 && (
          <div className="text-orange-400 text-center flex items-center justify-center space-x-1 pt-1">
            <FaFire className="animate-bounce" />
            <span>Active day</span>
          </div>
        )}
      </div>
    </div>
  </div>
)}

              </div>
            );
          })}
        </div>
      </div>
      
      {/* Enhanced period-specific stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 hover:shadow-lg transition-all duration-300 group animate-bounce-in">
          <div className="flex items-center justify-center mb-2">
            <FaStar className="text-2xl text-green-600 group-hover:animate-spin" />
          </div>
          <div className="text-lg font-bold text-green-600">+{periodStats.totalXPInPeriod.toLocaleString()}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">XP This Period</div>
        </div>
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 hover:shadow-lg transition-all duration-300 group animate-bounce-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-center mb-2">
            <FaPuzzlePiece className="text-2xl text-blue-600 group-hover:animate-bounce" />
          </div>
          <div className="text-lg font-bold text-blue-600">{periodStats.problemsSolvedInPeriod}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Problems This Period</div>
        </div>
        <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800 hover:shadow-lg transition-all duration-300 group animate-bounce-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-center mb-2">
            <FaCalendarDay className="text-2xl text-orange-600 group-hover:animate-pulse" />
          </div>
          <div className="text-lg font-bold text-orange-600">{periodStats.activeDaysInPeriod}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Active Days</div>
        </div>
        <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 hover:shadow-lg transition-all duration-300 group animate-bounce-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-center mb-2">
            <FaLightbulb className="text-2xl text-red-600 group-hover:animate-bounce" />
          </div>
          <div className="text-lg font-bold text-red-600">{periodStats.hintsUsedInPeriod}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400">Hints Used</div>
        </div>
      </div>
      
      <div className="text-center text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center space-x-2">
        <MdTimeline className="text-purple-500" />
        <span>Showing last {displayDays} days of XP progress</span>
      </div>
    </div>
  );
};

// MAIN COMPONENT - FIXED loading issues and optimized period switching
const ProgressPage = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();
  
  const [xpStats, setXpStats] = useState(null);
  const [xpHistory, setXpHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [fullYearAnalytics, setFullYearAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [problemCache, setProblemCache] = useState(new Map());
  const [initialDataLoaded, setInitialDataLoaded] = useState(false); // NEW: Track initial load

  // FIXED: Only run initial fetch once
  useEffect(() => {
    if (!initialDataLoaded) {
      fetchInitialData();
    }
  }, [initialDataLoaded]);

  // FIXED: Only handle XP changes after initial load
  useEffect(() => {
    if (user?.xp !== undefined && initialDataLoaded) {
      console.log('👤 User XP changed, refreshing data...');
      fetchInitialData();
    }
  }, [user?.xp, initialDataLoaded]);

  // Period-specific analytics fetch - FIXED dependencies
  const fetchPeriodAnalytics = useCallback(async (period) => {
    if (!period) return;
    
    setChartLoading(true);
    try {
      console.log('📊 Fetching analytics for period:', period);
      const response = await xpApi.getXPAnalytics(period);
      
      if (response.success) {
        setAnalytics(response.data);
        console.log('✅ Period analytics loaded:', {
          period,
          dailyXPCount: response.data.dailyXP?.length || 0
        });
      } else {
        console.warn('⚠️ Period analytics failed, using defaults');
        setAnalytics({
          dailyXP: [],
          xpByType: [],
          summary: {
            totalXPInPeriod: 0, totalActivities: 0, activeDays: 0,
            totalXPSpent: 0, problemsSolvedInPeriod: 0,
            hintsUsedInPeriod: 0
          }
        });
      }
    } catch (error) {
      console.error('❌ Error fetching period analytics:', error);
      showError('Failed to fetch period analytics');
    } finally {
      setChartLoading(false);
    }
  }, [showError]);

  // FIXED: Handle period change only after initial load
  useEffect(() => {
    if (initialDataLoaded && selectedPeriod) {
      fetchPeriodAnalytics(selectedPeriod);
    }
  }, [selectedPeriod, initialDataLoaded, fetchPeriodAnalytics]);

  // Function to get all problems with better pagination
  const fetchAllProblems = async () => {
    try {
      console.log('🔍 Fetching all problems for cache...');
      const response = await problemApi.getProblems({ limit: 1000 });
      if (response.success && response.data.problems) {
        const problemMap = new Map();
        response.data.problems.forEach(problem => {
          problemMap.set(problem._id.toString(), {
            title: problem.title,
            difficulty: problem.difficulty
          });
        });
        setProblemCache(problemMap);
        console.log('✅ Loaded', problemMap.size, 'problems into cache');
        return problemMap;
      }
    } catch (error) {
      console.error('Failed to fetch problems for cache:', error);
    }
    return new Map();
  };

  // XP history enrichment - same as before
  const enrichXPHistory = async (historyLogs, problemMap) => {
    console.log('🔍 Enriching XP history with problem names...');
    console.log('📋 Input logs:', historyLogs.length);
    console.log('📋 Problem cache size:', problemMap.size);
    
    const enrichedHistory = [];
    let enrichedCount = 0;
    
    for (const log of historyLogs) {
      const enrichedLog = { ...log };
      
      // Try to find problem ID from different sources
      let problemId = null;
      
      if (log.problemId) {
        problemId = log.problemId.toString();
        console.log(`📌 Found problemId in direct field: ${problemId}`);
      } else if (log.metadata?.problemId) {
        problemId = log.metadata.problemId.toString();
        console.log(`📌 Found problemId in metadata: ${problemId}`);
      }
      
      // If it's a problem-solved log and we have a problem ID, enrich it
      if (log.type === 'problem_solved' && problemId) {
        const problemData = problemMap.get(problemId);
        if (problemData) {
          enrichedLog.problemTitle = problemData.title;
          enrichedLog.problemDifficulty = problemData.difficulty;
          enrichedLog.description = `Solved: ${problemData.title}`;
          enrichedCount++;
          console.log(`✅ Enriched log ${enrichedCount}: ${problemData.title} (${problemData.difficulty})`);
        } else {
          console.log(`⚠️ Problem not found in cache for ID: ${problemId}`);
          try {
            const problemResponse = await problemApi.getProblem(problemId);
            if (problemResponse.success && problemResponse.data.problem) {
              const problem = problemResponse.data.problem;
              enrichedLog.problemTitle = problem.title;
              enrichedLog.problemDifficulty = problem.difficulty;
              enrichedLog.description = `Solved: ${problem.title}`;
              
              problemMap.set(problemId, {
                title: problem.title,
                difficulty: problem.difficulty
              });
              
              enrichedCount++;
              console.log(`✅ Fetched and enriched: ${problem.title}`);
            }
          } catch (fetchError) {
            console.error(`❌ Failed to fetch individual problem ${problemId}:`, fetchError);
          }
        }
      } else if (log.type === 'problem_solved') {
        console.log(`⚠️ Problem-solved log without problemId:`, {
          logId: log._id,
          description: log.description,
          metadata: log.metadata
        });
      }
      
      enrichedHistory.push(enrichedLog);
    }
    
    console.log(`✅ Enrichment complete: ${enrichedCount}/${historyLogs.length} logs enriched`);
    return enrichedHistory;
  };

  // FIXED: Initial data fetch with proper state management
  const fetchInitialData = async () => {
    setLoading(true);
    try {
      console.log('🔄 Fetching initial progress data...');
      
      // First, load all problems into cache
      let problemMap = problemCache;
      if (problemCache.size === 0) {
        problemMap = await fetchAllProblems();
      }
      
      // Fetch initial data (stats, history, year analytics, and initial period analytics)
      const [statsResponse, historyResponse, yearAnalyticsResponse, initialAnalyticsResponse] = await Promise.all([
        xpApi.getXPStats(),
        xpApi.getXPHistory({ limit: 20 }),
        xpApi.getXPAnalytics('365d'),
        xpApi.getXPAnalytics(selectedPeriod) // ADDED: Fetch initial period data too
      ]);

      console.log('📊 Initial API Responses:', {
        stats: statsResponse.success,
        history: historyResponse.success,
        yearAnalytics: yearAnalyticsResponse.success,
        initialAnalytics: initialAnalyticsResponse.success
      });

      if (statsResponse.success) {
        setXpStats(statsResponse.data);
        console.log('✅ XP Stats loaded');
      } else {
        console.warn('⚠️ XP Stats failed, using defaults');
        setXpStats({
          totalXP: 0, currentXP: 0, spentXP: 0,
          currentStreak: 0, longestStreak: 0, problemsSolved: 0,
          hintsUsed: 0, achievements: 0, breakdown: [], streakCalendar: {},
          totalDaysWithActivity: 0, totalDaysWithProblems: 0
        });
      }

      // Enrich XP history with problem names
      if (historyResponse.success && historyResponse.data.xpLogs) {
        console.log('📋 Raw XP logs received:', historyResponse.data.xpLogs.length);
        const enrichedHistory = await enrichXPHistory(historyResponse.data.xpLogs, problemMap);
        setXpHistory(enrichedHistory);
      } else {
        console.warn('⚠️ XP History failed');
        setXpHistory([]);
      }

      // Set year analytics
      if (yearAnalyticsResponse.success) {
        setFullYearAnalytics(yearAnalyticsResponse.data);
        console.log('✅ Year analytics loaded');
      } else {
        console.warn('⚠️ Year analytics failed');
        setFullYearAnalytics({ dailyXP: [], xpByType: [], summary: {} });
      }

      // ADDED: Set initial period analytics
      if (initialAnalyticsResponse.success) {
        setAnalytics(initialAnalyticsResponse.data);
        console.log('✅ Initial period analytics loaded');
      } else {
        console.warn('⚠️ Initial period analytics failed');
        setAnalytics({
          dailyXP: [],
          xpByType: [],
          summary: {
            totalXPInPeriod: 0, totalActivities: 0, activeDays: 0,
            totalXPSpent: 0, problemsSolvedInPeriod: 0,
            hintsUsedInPeriod: 0
          }
        });
      }

      setInitialDataLoaded(true); // FIXED: Mark initial data as loaded

    } catch (error) {
      console.error('❌ Error fetching initial progress data:', error);
      showError('Failed to fetch progress data. Please try again.');
      
      setXpStats({ 
        totalXP: user?.xp || 0, 
        currentXP: user?.xp || 0, 
        spentXP: 0, 
        currentStreak: 0, 
        longestStreak: 0, 
        problemsSolved: 0, 
        hintsUsed: 0, 
        achievements: 0, 
        breakdown: [], 
        streakCalendar: {},
        totalDaysWithActivity: 0,
        totalDaysWithProblems: 0
      });
      setAnalytics({
        dailyXP: [],
        xpByType: [],
        summary: {
          totalXPInPeriod: 0, totalActivities: 0, activeDays: 0,
          totalXPSpent: 0, problemsSolvedInPeriod: 0,
          hintsUsedInPeriod: 0
        }
      });
      setFullYearAnalytics({ dailyXP: [], xpByType: [], summary: {} });
      setInitialDataLoaded(true); // FIXED: Mark as loaded even on error
    } finally {
      setLoading(false);
    }
  };

  const calculateLevel = (xp) => Math.floor(xp / 100) + 1;
  const calculateXPToNextLevel = (xp) => {
    const currentLevel = calculateLevel(xp);
    const xpForNextLevel = currentLevel * 100;
    return xpForNextLevel - xp;
  };
  const calculateLevelProgress = (xp) => {
    const currentLevelXP = (calculateLevel(xp) - 1) * 100;
    const xpInCurrentLevel = xp - currentLevelXP;
    return Math.max(0, Math.min(100, (xpInCurrentLevel / 100) * 100));
  };

  const getDisplayValues = () => {
    const currentXP = xpStats?.currentXP ?? user?.xp ?? 0;
    const totalXP = xpStats?.totalXP ?? currentXP;
    const problemsSolved = xpStats?.problemsSolved ?? 0;
    const currentStreak = xpStats?.currentStreak ?? 0;
    const longestStreak = xpStats?.longestStreak ?? 0;
    const hintsUsed = xpStats?.hintsUsed ?? 0;
    const spentXP = xpStats?.spentXP ?? 0;
    const achievements = xpStats?.achievements ?? 0;
    const totalDaysWithActivity = xpStats?.totalDaysWithActivity ?? 0;
    const totalDaysWithProblems = xpStats?.totalDaysWithProblems ?? 0;

    return {
      currentXP, totalXP, spentXP, problemsSolved, currentStreak, longestStreak,
      hintsUsed, achievements, totalDaysWithActivity, totalDaysWithProblems,
      level: calculateLevel(currentXP),
      xpToNext: calculateXPToNextLevel(currentXP),
      levelProgress: calculateLevelProgress(currentXP)
    };
  };

  const isNewUser = () => {
    const values = getDisplayValues();
    return values.currentXP === 0 && values.problemsSolved === 0;
  };

  // FIXED: Refresh handler
  const handleRefresh = async () => {
    console.log('🔄 Manual refresh triggered');
    setInitialDataLoaded(false); // FIXED: Reset the flag to trigger fresh fetch
    showSuccess('Refreshing progress data...');
  };

  // FIXED: Simple period change handler
  const handlePeriodChange = (newPeriod) => {
    console.log('📊 Period changed from', selectedPeriod, 'to', newPeriod);
    setSelectedPeriod(newPeriod);
  };

  const getXPTypeIcon = (type) => {
    switch (type) {
      case 'problem_solved': return <FaCheck className="text-green-500" />;
      case 'hint_used': return <FaLightbulb className="text-yellow-500" />;
      case 'bonus': return <FaGift className="text-purple-500" />;
      case 'achievement': return <FaTrophy className="text-yellow-500" />;
      default: return <FaChartLine className="text-blue-500" />;
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        </div>

        <div className="relative max-w-7xl mx-auto p-6">
          <div className="animate-pulse space-y-8">
            <div className="flex items-center justify-between mb-8">
              <div className="space-y-3">
                <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded-lg w-64"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-96"></div>
              </div>
              <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded-lg w-32"></div>
            </div>
            <div className="h-40 bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-700 dark:to-gray-600 rounded-2xl"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-28 bg-gray-300 dark:bg-gray-700 rounded-2xl animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 h-96 bg-gray-300 dark:bg-gray-700 rounded-2xl"></div>
              <div className="h-96 bg-gray-300 dark:bg-gray-700 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const displayValues = getDisplayValues();
  const newUser = isNewUser();

  if (newUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        </div>

        <div className="relative max-w-4xl mx-auto p-6">
          <div className="text-center mb-12 animate-fade-in-up">
            <div className="relative inline-block mb-6">
              <HiSparkles className="text-8xl text-purple-500 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-xl animate-ping"></div>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-4">
              Welcome to Your Coding Journey!
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 flex items-center justify-center space-x-2">
              <FaRocket className="text-purple-500" />
              <span>Start solving problems to build your XP-based activity heatmap</span>
            </p>
          </div>
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-bounce-in">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl">
                <FaBullseye className="text-white text-xl" />
              </div>
              <span>Your XP Heatmap will show:</span>
            </h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                <div className="p-2 bg-green-500 rounded-lg">
                  <FaCheck className="text-white" />
                </div>
                <div>
                  <span className="font-semibold text-green-700 dark:text-green-300">Daily XP earned</span>
                  <span className="text-gray-700 dark:text-gray-300"> determines square color intensity</span>
                </div>
              </div>
              <div className="flex items-start space-x-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <FaChartLine className="text-white" />
                </div>
                <div>
                  <span className="font-semibold text-blue-700 dark:text-blue-300">Proportional visualization</span>
                  <span className="text-gray-700 dark:text-gray-300"> - more XP = darker green</span>
                </div>
              </div>
              <div className="flex items-start space-x-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
                <div className="p-2 bg-purple-500 rounded-lg">
                  <MdRefresh className="text-white" />
                </div>
                <div>
                  <span className="font-semibold text-purple-700 dark:text-purple-300">Real-time updates</span>
                  <span className="text-gray-700 dark:text-gray-300"> from your coding activity</span>
                </div>
              </div>
            </div>
            <div className="mt-8 text-center">
              <a 
                href="/problems" 
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-lg rounded-2xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-xl"
              >
                <FaPuzzlePiece className="mr-3" />
                Start Solving Problems
                <FaArrowRight className="ml-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
      {/* Enhanced Animated Background Elements */}
      <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-2xl animate-pulse"></div>
      </div>

      <div className="relative max-w-7xl mx-auto p-6 space-y-8">
        {/* Enhanced Header with refresh button */}
        <div className="mb-8 flex justify-between items-center animate-fade-in-up">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
              <MdShowChart className="text-3xl text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Your Progress
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center space-x-2">
                <HiChartBar className="text-purple-500" />
                <span>Track your coding journey with XP-based activity visualization</span>
              </p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="group flex items-center space-x-2 px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
          >
            <FaSync className="group-hover:animate-spin transition-transform" />
            <span className="font-medium">Refresh</span>
          </button>
        </div>

        {/* Enhanced Level & XP Overview */}
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 rounded-3xl p-8 text-white shadow-2xl animate-slide-in-up">
          {/* Animated background elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl animate-float"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-lg animate-float-delayed"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="animate-fade-in-left">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                    <HiLightningBolt className="text-3xl text-yellow-300 animate-bounce" />
                  </div>
                  <h2 className="text-3xl font-bold">
                    Level {displayValues.level}
                  </h2>
                </div>
                <p className="text-blue-100 flex items-center space-x-2">
                  <FaStar className="text-yellow-300" />
                  <span>{displayValues.currentXP.toLocaleString()} XP • {displayValues.xpToNext} XP to next level</span>
                </p>
                {displayValues.spentXP > 0 && (
                  <p className="text-blue-200 text-sm mt-2 flex items-center space-x-2">
                    <FaLightbulb className="text-yellow-300" />
                    <span>
                      Total earned: {displayValues.totalXP.toLocaleString()} XP 
                      (Spent: {displayValues.spentXP.toLocaleString()} XP on hints)
                    </span>
                  </p>
                )}
              </div>
              <div className="text-right animate-fade-in-right">
                <div className="p-6 bg-white/10 rounded-3xl backdrop-blur-sm border border-white/20">
                  <div className="text-4xl font-bold mb-2">{displayValues.currentXP.toLocaleString()}</div>
                  <div className="text-blue-100 flex items-center justify-center space-x-2">
                    <FaStar className="text-yellow-300" />
                    <span>Current XP</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Enhanced Level Progress Bar */}
            <div className="mt-6">
              <div className="flex justify-between text-sm text-blue-100 mb-2">
                <span className="flex items-center space-x-1">
                  <HiSparkles />
                  <span>Level {displayValues.level}</span>
                </span>
                <span className="font-bold">{displayValues.levelProgress.toFixed(1)}%</span>
                <span className="flex items-center space-x-1">
                  <HiTrendingUp />
                  <span>Level {displayValues.level + 1}</span>
                </span>
              </div>
              <div className="relative bg-white/20 rounded-full h-4 overflow-hidden backdrop-blur-sm">
                <div
                  className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${displayValues.levelProgress}%` }}
                >
                  <div className="absolute inset-0 bg-white/30 animate-shimmer"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-slide-in-up">
          <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/30 dark:border-gray-700/30 animate-bounce-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaPuzzlePiece className="text-2xl text-green-600 dark:text-green-400" />
              </div>
              <HiTrendingUp className="text-green-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">{displayValues.problemsSolved}</div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Problems Solved</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaCheck className="text-green-500" />
              <span>Total lifetime problems</span>
            </div>
          </div>

          <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/30 dark:border-gray-700/30 animate-bounce-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaCalendarDay className="text-2xl text-orange-600 dark:text-orange-400" />
              </div>
              <MdTrendingUp className="text-orange-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">{displayValues.totalDaysWithActivity}</div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Active Days</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaClock className="text-orange-500" />
              <span>Total lifetime active days</span>
            </div>
          </div>

          <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/30 dark:border-gray-700/30 animate-bounce-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaFire className="text-2xl text-purple-600 dark:text-purple-400 animate-pulse" />
              </div>
              <HiLightningBolt className="text-purple-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">{displayValues.currentStreak}</div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Current Streak</div>
                          <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaFire className="text-purple-500" />
              <span>Consecutive days</span>
            </div>
          </div>

          <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-white/30 dark:border-gray-700/30 animate-bounce-in" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaTrophy className="text-2xl text-blue-600 dark:text-blue-400" />
              </div>
              <MdTrendingUp className="text-blue-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">{displayValues.longestStreak}</div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Longest Streak</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaTrophy className="text-blue-500" />
              <span>Best streak achieved</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* XP Progress Chart - only this chart reloads on period change */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 lg:col-span-2 animate-slide-in-left">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                  <FaChartLine className="text-xl text-white" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  XP Progress (Last {selectedPeriod === '15d' ? '15' : '7'} Days)
                </h2>
              </div>
              <select
                className="px-4 py-2 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                value={selectedPeriod}
                onChange={(e) => handlePeriodChange(e.target.value)}
              >
                <option value="7d">📊 Last 7 days</option>
                <option value="15d">📈 Last 15 days</option>
              </select>
            </div>
            <XPProgressChart
              analytics={analytics}
              selectedPeriod={selectedPeriod}
              displayValues={displayValues}
              isLoading={chartLoading}
            />
          </div>

          {/* XP Activity Heatmap - does not reload on period change */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-slide-in-right">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-green-500 to-teal-500 rounded-xl">
                <FaCalendarDay className="text-xl text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                XP Activity Heatmap
              </h2>
            </div>
            {fullYearAnalytics && fullYearAnalytics.dailyXP && fullYearAnalytics.dailyXP.length > 0 ? (
              <XPHeatmapCalendar
                analyticsData={fullYearAnalytics}
                className="mb-4"
              />
            ) : (
              <div className="text-center py-12 animate-bounce-in">
                <div className="relative inline-block mb-6">
                  <FaCalendarDay className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-teal-500/20 blur-2xl animate-ping"></div>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Start your XP heatmap!
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Solve problems daily to build your XP-based activity heatmap
                </p>
                <a
                  href="/problems"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  <FaPuzzlePiece className="mr-2" />
                  Solve First Problem
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Recent Activity */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-slide-in-up">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl">
              <MdAccessTime className="text-xl text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Recent Activity
            </h2>
          </div>
          {xpHistory && xpHistory.length > 0 ? (
            <div className="space-y-4">
              {xpHistory.map((log, index) => (
                <div key={log._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600 animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                      {getXPTypeIcon(log.type)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center space-x-2">
                        <span>{log.description}</span>
                        {log.type === 'problem_solved' && (
                          <span className="text-xs bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 text-orange-600 dark:text-orange-400 px-2 py-1 rounded-full border border-orange-200 dark:border-orange-800 font-semibold">
                            HEATMAP
                          </span>
                        )}
                        {log.problemDifficulty && (
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getDifficultyColor(log.problemDifficulty)}`}>
                            {log.problemDifficulty}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-2 mt-1">
                        <MdAccessTime />
                        <span>{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center space-x-1 ${
                    log.type === 'problem_solved' ? 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' :
                    log.type === 'hint_used' ? 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800' :
                    log.type === 'bonus' ? 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800' :
                    log.type === 'achievement' ? 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800' :
                    'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                  }`}>
                    <span>{log.delta > 0 ? '+' : ''}{log.delta}</span>
                    <span className="text-xs">XP</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 animate-bounce-in">
              <div className="relative inline-block mb-6">
                <FaBullseye className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-2xl animate-ping"></div>
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No activity yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start solving problems to earn XP and build your activity heatmap!
              </p>
              <a
                href="/problems"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <FaPuzzlePiece className="mr-2" />
                Browse Problems
              </a>
            </div>
          )}
        </div>

        {/* Enhanced Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-in-up">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 text-center group hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="relative inline-block mb-6">
              <HiPuzzle className="text-6xl text-blue-600 dark:text-blue-400 group-hover:animate-bounce transition-all" />
              <div className="absolute inset-0 bg-blue-500/20 blur-xl opacity-0 group-hover:opacity-100 animate-ping"></div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              Solve Problems
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Fill your heatmap with XP-based visualization
            </p>
            <a
              href="/problems"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <FaCode className="mr-2" />
              Continue Coding
            </a>
          </div>
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 text-center group hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="relative inline-block mb-6">
              <FaTrophy className="text-6xl text-yellow-600 dark:text-yellow-400 group-hover:animate-bounce transition-all" />
              <div className="absolute inset-0 bg-yellow-500/20 blur-xl opacity-0 group-hover:opacity-100 animate-ping"></div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              Leaderboard
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-3">
              Compare your progress with others
            </p>
            <div className="text-sm text-gray-500 mb-6 flex items-center justify-center space-x-2">
              <FaStar className="text-yellow-500" />
              <span>Current XP: {displayValues.currentXP.toLocaleString()}</span>
            </div>
            <a
              href="/leaderboard"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-semibold rounded-xl hover:from-yellow-700 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <FaTrophy className="mr-2" />
              View Rankings
            </a>
          </div>
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 text-center group hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="relative inline-block mb-6">
              <HiBookOpen className="text-6xl text-green-600 dark:text-green-400 group-hover:animate-bounce transition-all" />
              <div className="absolute inset-0 bg-green-500/20 blur-xl opacity-0 group-hover:opacity-100 animate-ping"></div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              Learning Paths
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Structured courses to guide your journey
            </p>
            <a
              href="/courses"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <FaBookOpen className="mr-2" />
              Browse Courses
            </a>
          </div>
        </div>
      </div>

      {/* Enhanced CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-180deg); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-up {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.3); }
          50% { opacity: 1; transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 5px rgba(34, 197, 94, 0.5); }
          50% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.8); }
        }
        @keyframes fade-in-left {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out; }
        .animate-slide-in-up { animation: slide-in-up 0.8s ease-out; }
        .animate-slide-in-left { animation: slide-in-left 0.8s ease-out; }
        .animate-slide-in-right { animation: slide-in-right 0.8s ease-out; }
        .animate-bounce-in { animation: bounce-in 0.6s ease-out; }
        .animate-shimmer { animation: shimmer 2s ease-in-out infinite; }
        .animate-glow { animation: glow 2s ease-in-out infinite; }
        .animate-fade-in-left { animation: fade-in-left 0.6s ease-out; }
        .animate-fade-in-right { animation: fade-in-right 0.6s ease-out; }
        .animate-fade-in { animation: fade-in-up 0.4s ease-out; }
      `}</style>
    </div>
  );
};

export default ProgressPage;

