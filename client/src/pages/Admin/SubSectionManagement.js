import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import sectionApi from '../../api/sectionApi';
import subSectionApi from '../../api/subSectionApi';
import { HiCollection } from 'react-icons/hi';
import {
  FaBookOpen, FaPlus, FaEdit, FaTrash, FaEye, FaClock,
  FaLayerGroup, FaPuzzlePiece, FaCheck, FaBolt
} from 'react-icons/fa';
import {
  MdLibraryBooks, MdLayers, MdQuiz, MdClose, MdEdit,
  MdVisibility, MdDelete, MdAccessTime
} from 'react-icons/md';
import {
  HiChevronRight, HiAcademicCap, HiLightBulb
} from 'react-icons/hi2';

const SubSectionManagement = () => {
  const { courseId, sectionId } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [section, setSection] = useState(null);
  const [subSections, setSubSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSubSection, setEditingSubSection] = useState(null);
  const [sectionNotFound, setSectionNotFound] = useState(false);

  const [subSectionData, setSubSectionData] = useState({
    title: '',
    description: '',
    order: 0,
    estimatedTime: 0
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => { if (sectionId) fetchData(); }, [sectionId]);

  const fetchData = async () => {
    setLoading(true);
    setSectionNotFound(false);
    try {
      const [sectionResponse, subSectionsResponse] = await Promise.all([
        sectionApi.getSection(sectionId),
        subSectionApi.getSubSectionsBySection(sectionId)
      ]);
      if (sectionResponse.success) setSection(sectionResponse.data.section);
      else setSectionNotFound(true);
      if (subSectionsResponse.success) setSubSections(subSectionsResponse.data.subSections);
    } catch (error) {
      if (error.message?.includes('not found') || error.response?.status === 404) setSectionNotFound(true);
      else showError('Failed to fetch section data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubSection = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const response = await subSectionApi.createSubSection(sectionId, {
        ...subSectionData,
        order: subSections.length,
        estimatedTime: parseInt(subSectionData.estimatedTime) || 0
      });
      if (response.success) {
        showSuccess('Subsection created successfully!');
        setShowCreateModal(false);
        resetSubSectionData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to create subsection');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateSubSection = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const response = await subSectionApi.updateSubSection(editingSubSection._id, {
        ...subSectionData,
        estimatedTime: parseInt(subSectionData.estimatedTime) || 0
      });
      if (response.success) {
        showSuccess('Subsection updated successfully!');
        setEditingSubSection(null);
        resetSubSectionData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to update subsection');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSubSection = async (subSectionId, subSectionTitle) => {
    if (!window.confirm(`Are you sure you want to delete subsection "${subSectionTitle}"? This will also delete all problems in this subsection. This action cannot be undone.`)) return;
    try {
      const response = await subSectionApi.deleteSubSection(subSectionId);
      if (response.success) {
        showWarning(`Subsection "${subSectionTitle}" has been deleted`);
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to delete subsection');
    }
  };

  const startEdit = (subSection) => {
    setEditingSubSection(subSection);
    setSubSectionData({
      title: subSection.title,
      description: subSection.description || '',
      order: subSection.order,
      estimatedTime: subSection.estimatedTime || 0
    });
  };

  const resetSubSectionData = () => {
    setSubSectionData({
      title: '',
      description: '',
      order: 0,
      estimatedTime: 0
    });
  };
  const cancelEdit = () => {
    setEditingSubSection(null);
    setShowCreateModal(false);
    resetSubSectionData();
  };
  const handleBack = () => {
    navigate(`/admin/courses/${courseId}/sections`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        <div className="animate-pulse max-w-7xl mx-auto p-6">
          <div className="h-10 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-800 dark:to-blue-800 mb-4 rounded-xl"></div>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 mb-3 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (sectionNotFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 max-w-xl mx-auto mt-10 text-center">
          <HiCollection className="text-6xl text-blue-400 mx-auto mb-7 animate-bounce" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Section Not Found</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The section you're looking for doesn't exist.<br />You need to create sections first before managing subsections.</p>
          <div className="flex justify-center gap-4 mb-8">
            <button onClick={() => navigate('/admin/courses')} className="btn-secondary flex items-center"><FaBookOpen className="mr-2" /> Back to Courses</button>
            <button onClick={() => navigate(`/admin/courses/${courseId}/sections`)} className="btn-primary flex items-center"><FaLayerGroup className="mr-2" /> Go to Sections</button>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 p-5 rounded-lg border border-blue-200/30 dark:border-blue-700/30 text-sm text-blue-900 dark:text-blue-100 text-left max-w-sm mx-auto">
            <div className="font-semibold flex items-center gap-2 mb-1"><HiAcademicCap className="text-lg" /> Hierarchical Structure:</div>
            <ul className="ml-4">
              <li>• <b>Course</b> → Contains multiple sections</li>
              <li>• <b>Section</b> → Contains subsections and problems</li>
              <li>• <b>Subsection</b> → Contains related problems</li>
              <li>• <b>Problem</b> → Individual coding challenges</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
      </div>
      <div className="relative max-w-5xl mx-auto p-6 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center my-4 space-x-1 text-xs md:text-sm">
          <button onClick={() => navigate('/admin/courses')} className="flex items-center gap-1 px-2 text-purple-600 dark:text-purple-400 hover:underline"><FaBookOpen /> Courses</button>
          <HiChevronRight />
          <button onClick={() => navigate(`/admin/courses/${courseId}`)} className="px-2 text-blue-600 dark:text-blue-400 hover:underline">{section?.courseId?.title || 'Course'}</button>
          <HiChevronRight />
          <button onClick={() => navigate(`/admin/courses/${courseId}/sections`)} className="px-2 text-green-600 dark:text-green-400 hover:underline"><FaLayerGroup /> Sections</button>
          <HiChevronRight />
          <span className="px-2 text-gray-900 dark:text-white">{section?.title}</span>
          <HiChevronRight />
          <span className="px-2 text-gray-900 dark:text-white"><HiCollection className="inline" /> Subsections</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBack}
              className="group flex items-center px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              title="Go back to sections"
            >
              <FaLayerGroup className="group-hover:-translate-x-1 transition-transform duration-200" />
            </button>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl shadow-lg">
                <HiCollection className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  Subsection Management
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 pt-1 flex items-center gap-2">
                  <MdLibraryBooks className="text-purple-500" />
                  Manage subsections for <span className="font-semibold">{section?.title}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate(`/admin/courses/${courseId}/sections`)} className="btn-secondary flex items-center"><FaLayerGroup className="mr-2" /> All Sections</button>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center"><FaPlus className="mr-2" /> Add Subsection</button>
          </div>
        </div>

        {/* Subsections List */}
        {subSections.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 py-16 text-center animate-bounce-in">
            <HiCollection className="text-7xl text-blue-400 mb-6 mx-auto animate-pulse" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No subsections yet</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-8 text-lg">
              Create your first subsection to further organize content within this section.<br />
              Subsections let you group related problems together for better learning flow.
            </p>
            <div className="flex justify-center gap-3 mb-5">
              <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center"><FaPlus className="mr-2" /> Add First Subsection</button>
              <button onClick={() => navigate(`/admin/courses/${courseId}/sections/${sectionId}/problems`)} className="btn-secondary flex items-center"><FaPuzzlePiece className="mr-2" /> Add Problems to Section</button>
            </div>
            <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 p-6 rounded-lg border border-blue-200/30 dark:border-blue-700/30 text-left max-w-xl mx-auto">
              <div className="font-bold mb-2 flex items-center gap-2"><HiLightBulb className="text-yellow-500" /> Hierarchical Organization:</div>
              <ul className="text-sm text-blue-900 dark:text-blue-100 ml-4 space-y-1">
                <li>• <b>Course</b> → <b>Section</b> → <b>Subsection</b> → <b>Problems</b></li>
                <li>• Each problem is linked to its parent containers</li>
                <li>• Problems inherit access control from their section</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {subSections.map((subSection, index) => (
              <div 
                key={subSection._id}
                className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/20 p-5 hover:shadow-2xl transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-lg font-bold text-blue-500 w-8 text-center">{String(subSection.order + 1).padStart(2, '0')}</div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{subSection.title}</h3>
                      {subSection.description && (
                        <p className="text-gray-700 dark:text-gray-300 mt-1">{subSection.description}</p>
                      )}
                      <div className="flex items-center gap-5 text-sm text-gray-500 dark:text-gray-400 mt-2">
                        <span className="flex items-center gap-1"><FaPuzzlePiece /> {subSection.problems?.length || 0} problems</span>
                        {subSection.estimatedTime > 0 && (
                          <span className="flex items-center gap-1"><FaClock /> {subSection.estimatedTime} min</span>
                        )}
                        <span className="flex items-center gap-1"><FaBolt /> Order: {subSection.order}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => navigate(`/courses/${courseId}/sections/${sectionId}/subsections/${subSection._id}`)} className="btn-secondary text-sm" title="View Subsection"><MdVisibility className="mr-1" />View</button>
                    <button onClick={() => startEdit(subSection)} className="btn-secondary text-sm" title="Edit Subsection"><MdEdit className="mr-1" />Edit</button>
                    <button onClick={() => navigate(`/admin/courses/${courseId}/sections/${sectionId}/subsections/${subSection._id}/problems`)} className="btn-primary text-sm" title="Manage Problems"><MdQuiz className="mr-1" />Problems</button>
                    <button
                      onClick={() => handleDeleteSubSection(subSection._id, subSection.title)}
                      className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-medium px-4 py-2 rounded-xl flex items-center text-sm shadow"
                      title="Delete Subsection"
                    ><MdDelete className="mr-1" />Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Subsection Modal */}
        {(showCreateModal || editingSubSection) && (
          <div className="fixed inset-0 bg-gray-600/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-8 w-[480px] shadow-2xl rounded-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-white/20 dark:border-gray-700/20">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl"><FaLayerGroup className="text-white text-xl" /></span>
                  <span className="text-lg font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">{editingSubSection ? 'Edit Subsection' : 'Create New Subsection'}</span>
                </div>
                <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" onClick={cancelEdit}><MdClose size={22} /></button>
              </div>
              <div className="mb-3 text-xs text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3">
                <span>📚 <b>Course</b>: {section?.courseId?.title || '...'}</span><br />
                <span>📑 <b>Section</b>: {section?.title}</span>
              </div>
              <form onSubmit={editingSubSection ? handleUpdateSubSection : handleCreateSubSection} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Subsection Title</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-700/60 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                    value={subSectionData.title}
                    onChange={e => setSubSectionData({ ...subSectionData, title: e.target.value })}
                    placeholder="e.g., Basic Array Operations"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-700/60 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                    rows={3}
                    value={subSectionData.description}
                    onChange={e => setSubSectionData({ ...subSectionData, description: e.target.value })}
                    placeholder="Brief description of this subsection"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Estimated Time (minutes)</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-700/60 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                    placeholder="e.g., 30, 60, 120"
                    value={subSectionData.estimatedTime}
                    onChange={e => setSubSectionData({ ...subSectionData, estimatedTime: e.target.value })}
                    min="0"
                  />
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Estimated time in minutes (e.g., 30 for 30 min)
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Order</label>
                  <input
                    type="number"
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-700/60 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                    placeholder="Subsection order (0, 1, 2...)"
                    value={subSectionData.order}
                    onChange={e => setSubSectionData({ ...subSectionData, order: parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button type="button" onClick={cancelEdit} className="btn-secondary">Cancel</button>
                  <button type="submit" disabled={actionLoading} className="btn-primary flex items-center">
                    {actionLoading ? <div className="loading-spinner"></div> : editingSubSection ? 'Update Subsection' : 'Create Subsection'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      <style jsx>{`
        @keyframes float {0%,100%{transform:translateY(0) rotate(0deg);} 50%{transform:translateY(-20px) rotate(180deg);}}
        @keyframes float-delayed {0%,100%{transform:translateY(0) rotate(0deg);} 50%{transform:translateY(-15px) rotate(-180deg);}}
        @keyframes fade-in-up {from{opacity:0;transform:translateY(30px);} to{opacity:1;transform:translateY(0);}}
        @keyframes text-shimmer {0%{background-position:-200% center;} 100%{background-position:200% center;}}
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out; }
        .animate-text-shimmer { animation: text-shimmer 3s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default SubSectionManagement;
