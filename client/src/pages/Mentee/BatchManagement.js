import React, { useState, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import menteeApi from '../../api/menteeApi';

const BatchManagement = () => {
  const { showSuccess, showError, showWarning } = useNotification();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(null);

  const [batchData, setBatchData] = useState(getInitialBatchData());
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, []);

  function getInitialBatchData() {
    return {
      name: '',
      description: '',
      maxStudents: 100,
      courses: [],
      settings: {
        allowJoin: true,
        requireApproval: false,
        sendProgress: true,
      },
      expiresAt: '',
    };
  }

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const response = await menteeApi.getBatches();
      if (response.success) {
        setBatches(response.data.batches || []);
      }
    } catch (error) {
      showError('Failed to fetch batches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const response = await menteeApi.createBatch(batchData);
      if (response.success) {
        showSuccess('Batch created successfully!');
        setShowCreateModal(false);
        resetBatchData();
        fetchBatches();
      }
    } catch (error) {
      showError(error.message || 'Failed to create batch');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateBatch = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const response = await menteeApi.updateBatch(editingBatch._id, batchData);
      if (response.success) {
        showSuccess('Batch updated successfully!');
        setEditingBatch(null);
        resetBatchData();
        fetchBatches();
      }
    } catch (error) {
      showError(error.message || 'Failed to update batch');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBatch = async (batchId, batchName) => {
    if (!window.confirm(`Delete batch "${batchName}"? This action cannot be undone.`)) return;
    try {
      const response = await menteeApi.deleteBatch(batchId);
      if (response.success) {
        showWarning(`Batch "${batchName}" has been deleted`);
        fetchBatches();
      }
    } catch (error) {
      showError(error.message || 'Failed to delete batch');
    }
  };

  const handleRefreshJoinLink = async (batchId) => {
    try {
      const response = await menteeApi.refreshJoinLink(batchId);
      if (response.success) {
        showSuccess('Join link refreshed successfully!');
        fetchBatches();
      }
    } catch (error) {
      showError(error.message || 'Failed to refresh join link');
    }
  };

  const startEdit = (batch) => {
    setEditingBatch(batch);
    setBatchData({
      name: batch.name || '',
      description: batch.description || '',
      maxStudents: batch.maxStudents || 100,
      courses: batch.courses?.map((c) => c._id) || [],
      settings: batch.settings || {
        allowJoin: true,
        requireApproval: false,
        sendProgress: true,
      },
      expiresAt: batch.expiresAt
        ? new Date(batch.expiresAt).toISOString().split('T')[0]
        : '',
    });
  };

  const resetBatchData = () => setBatchData(getInitialBatchData());
  const cancelEdit = () => {
    setEditingBatch(null);
    setShowCreateModal(false);
    resetBatchData();
  };

  const copyJoinLink = async (joinLink) => {
    try {
      await navigator.clipboard.writeText(joinLink);
      showSuccess('Join link copied to clipboard!');
    } catch {
      showError('Failed to copy join link');
    }
  };

  // Helper: make full join URL for a batch, or return '' if missing
  const getFullJoinLink = (batch) =>
    batch && batch.joinToken
      ? `${window.location.origin}/user/batch/join/${batch.joinToken}`
      : '';

  // UI: Loading State
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Main UI:
  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Batch Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Create and manage your student batches
          </p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          Create New Batch
        </button>
      </div>

      {batches.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🎓</div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
            No batches yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first batch to start mentoring students.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            Create Your First Batch
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {batches.map((batch) => (
            <div key={batch._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {batch.name}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        batch.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {batch.isActive ? 'Active' : 'Inactive'}
                    </span>
                    {batch.settings?.requireApproval && (
                      <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">
                        Approval Required
                      </span>
                    )}
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {batch.description || 'No description provided'}
                  </p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {batch.students?.length || 0}
                      </div>
                      <div className="text-sm text-gray-500">Students</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {batch.courses?.length || 0}
                      </div>
                      <div className="text-sm text-gray-500">Courses</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {batch.maxStudents}
                      </div>
                      <div className="text-sm text-gray-500">Max Students</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {batch.students?.filter((s) => s.isActive).length || 0}
                      </div>
                      <div className="text-sm text-gray-500">Active</div>
                    </div>
                  </div>

                  {/* Join Link section */}
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Join Link:
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 font-mono break-all">
                          {getFullJoinLink(batch) || (
                            <span className="text-red-500">No join link!</span>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => copyJoinLink(getFullJoinLink(batch))}
                          className="btn-secondary text-sm"
                          disabled={!getFullJoinLink(batch)}
                        >
                          Copy
                        </button>
                        <button
                          onClick={() => handleRefreshJoinLink(batch._id)}
                          className="btn-secondary text-sm"
                        >
                          Refresh
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-500">
                    Created {new Date(batch.createdAt).toLocaleDateString()}
                    {batch.expiresAt && (
                      <span className="ml-4">
                        Expires {new Date(batch.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col space-y-2 ml-6">
                  <a
                    href={`/mentee/batches/${batch._id}`}
                    className="btn-secondary text-center"
                  >
                    View Details
                  </a>
                  <a
                    href={`/mentee/batches/${batch._id}/progress`}
                    className="btn-primary text-center"
                  >
                    Track Progress
                  </a>
                  <button
                    onClick={() => setShowInviteModal(batch)}
                    className="btn-secondary"
                  >
                    Send Invites
                  </button>
                  <button
                    onClick={() => startEdit(batch)}
                    className="btn-secondary"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteBatch(batch._id, batch.name)}
                    className="text-red-600 hover:text-red-800 px-4 py-2 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Batch Modal */}
      {(showCreateModal || editingBatch) && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
                {editingBatch ? 'Edit Batch' : 'Create New Batch'}
              </h3>
              <form
                onSubmit={editingBatch ? handleUpdateBatch : handleCreateBatch}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Batch Name
                    </label>
                    <input
                      type="text"
                      className="input-field mt-1"
                      value={batchData.name}
                      onChange={(e) =>
                        setBatchData({ ...batchData, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Description
                    </label>
                    <textarea
                      className="input-field mt-1"
                      rows={3}
                      value={batchData.description}
                      onChange={(e) =>
                        setBatchData({ ...batchData, description: e.target.value })
                      }
                      placeholder="Describe the purpose and goals of this batch..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Maximum Students
                    </label>
                    <input
                      type="number"
                      className="input-field mt-1"
                      min="1"
                      max="1000"
                      value={batchData.maxStudents}
                      onChange={(e) =>
                        setBatchData({
                          ...batchData,
                          maxStudents: parseInt(e.target.value) || 1,
                        })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Expiry Date (Optional)
                    </label>
                    <input
                      type="date"
                      className="input-field mt-1"
                      value={batchData.expiresAt}
                      onChange={(e) =>
                        setBatchData({
                          ...batchData,
                          expiresAt: e.target.value,
                        })
                      }
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                {/* Settings */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Batch Settings</label>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-3"
                        checked={batchData.settings.allowJoin}
                        onChange={(e) =>
                          setBatchData({
                            ...batchData,
                            settings: {
                              ...batchData.settings,
                              allowJoin: e.target.checked,
                            },
                          })
                        }
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Allow students to join via link
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-3"
                        checked={batchData.settings.requireApproval}
                        onChange={(e) =>
                          setBatchData({
                            ...batchData,
                            settings: {
                              ...batchData.settings,
                              requireApproval: e.target.checked,
                            },
                          })
                        }
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Require approval for new students
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="mr-3"
                        checked={batchData.settings.sendProgress}
                        onChange={(e) =>
                          setBatchData({
                            ...batchData,
                            settings: {
                              ...batchData.settings,
                              sendProgress: e.target.checked,
                            },
                          })
                        }
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Send progress updates to students
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="btn-primary"
                  >
                    {actionLoading ? (
                      <div className="loading-spinner"></div>
                    ) : editingBatch ? (
                      'Update Batch'
                    ) : (
                      'Create Batch'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <InviteModal
          batch={showInviteModal}
          onClose={() => setShowInviteModal(null)}
          onSuccess={() => {
            setShowInviteModal(null);
            showSuccess('Invitations sent successfully!');
          }}
        />
      )}
    </div>
  );
};

const InviteModal = ({ batch, onClose, onSuccess }) => {
  const [emails, setEmails] = useState(['']);
  const [sending, setSending] = useState(false);
  const { showError } = useNotification();

  const addEmailField = () => setEmails([...emails, '']);
  const removeEmailField = (index) =>
    setEmails(emails.filter((_, i) => i !== index));
  const updateEmail = (index, value) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);
  };

  const handleSendInvites = async (e) => {
    e.preventDefault();
    setSending(true);

    const validEmails = emails.filter(
      (email) => email.trim() && email.includes('@')
    );
    if (validEmails.length === 0) {
      showError('Please enter at least one valid email address');
      setSending(false);
      return;
    }
    try {
      await menteeApi.sendInvitations(batch._id, validEmails);
      onSuccess();
    } catch (error) {
      showError(error.message || 'Failed to send invitations');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white dark:bg-gray-800">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
            Invite Students to "{batch.name}"
          </h3>
          <form onSubmit={handleSendInvites} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Addresses
              </label>
              {emails.map((email, index) => (
                <div key={index} className="flex items-center space-x-2 mb-2">
                  <input
                    type="email"
                    className="input-field flex-1"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => updateEmail(index, e.target.value)}
                  />
                  {emails.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEmailField(index)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addEmailField}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                + Add another email
              </button>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Students will receive an email with a link to join "{batch.name}".
                They'll need to create an account or log in to join the batch.
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="btn-primary"
              >
                {sending ? (
                  <div className="loading-spinner"></div>
                ) : (
                  'Send Invitations'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BatchManagement;
