import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { internshipAPI, applicationAPI } from '../utils/api';
import { Plus, Users, Briefcase, Trophy, Mail, X } from 'lucide-react';
import Watermark from '../components/Watermark';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [myInternships, setMyInternships] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [applications, setApplications] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requiredSkills: '',
    location: '',
    duration: '',
    stipend: '',
    experienceRequired: 'Fresher',
  });

  useEffect(() => {
    loadMyInternships();
  }, []);

  const loadMyInternships = async () => {
    try {
      const response = await internshipAPI.getMyPostings();
      setMyInternships(response.data.internships);
    } catch (error) {
      console.error('Failed to load internships:', error);
    }
  };

  const loadApplications = async (internshipId) => {
    setLoading(true);
    try {
      const response = await applicationAPI.getInternshipApplications(internshipId);
      setApplications(response.data.applications);
    } catch (error) {
      console.error('Failed to load applications:', error);
    }
    setLoading(false);
  };

  const handleCreateInternship = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const skillsArray = formData.requiredSkills
        .split(',')
        .map(s => s.trim())
        .filter(s => s);

      await internshipAPI.create({
        ...formData,
        requiredSkills: skillsArray,
      });

      alert('Internship posted successfully!');
      setShowCreateForm(false);
      setFormData({
        title: '',
        description: '',
        requiredSkills: '',
        location: '',
        duration: '',
        stipend: '',
        experienceRequired: 'Fresher',
      });
      loadMyInternships();
    } catch (error) {
      alert('Failed to create internship: ' + (error.response?.data?.error || 'Unknown error'));
    }
    setLoading(false);
  };

  const viewApplications = (internship) => {
    setSelectedInternship(internship);
    loadApplications(internship._id);
  };

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      await applicationAPI.updateStatus(applicationId, { status });
      loadApplications(selectedInternship._id);
      alert('Application status updated!');
    } catch (error) {
      alert('Failed to update status: ' + (error.response?.data?.error || 'Unknown error'));
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Watermark */}
      <Watermark />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
            <p className="text-gray-600 mt-1">{user?.companyName}</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Post New Internship</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Briefcase className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Postings</p>
                <p className="text-2xl font-bold text-gray-900">{myInternships.length}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold text-gray-900">
                  {myInternships.reduce((sum, i) => sum + i.applicationCount, 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Trophy className="w-8 h-8 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Match Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {myInternships.length > 0 ? '75%' : '0%'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-6">My Internship Postings</h2>
        <div className="grid gap-6 mb-8">
          {myInternships.length === 0 ? (
            <div className="card text-center py-12">
              <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No internships posted yet</h3>
              <p className="text-gray-600 mb-6">Create your first internship posting to start receiving applications</p>
              <button onClick={() => setShowCreateForm(true)} className="btn-primary">
                Post Your First Internship
              </button>
            </div>
          ) : (
            myInternships.map((internship) => (
              <div key={internship._id} className="card hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900">{internship.title}</h3>
                    <p className="text-gray-600 mt-2">{internship.description}</p>
                    
                    <div className="flex flex-wrap gap-2 mt-4">
                      {internship.requiredSkills.map((skill, idx) => (
                        <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center space-x-6 mt-4 text-sm text-gray-600">
                      <span>📍 {internship.location}</span>
                      <span>⏰ {internship.duration}</span>
                      <span>💰 {internship.stipend}</span>
                      <span className="font-medium text-primary-600">
                        {internship.applicationCount} Applications
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => viewApplications(internship)}
                    className="btn-primary ml-4"
                  >
                    View Applications
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Post New Internship</h2>
              <button onClick={() => setShowCreateForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateInternship} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Frontend Developer Intern"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  rows="4"
                  placeholder="Describe the role, responsibilities, and what you're looking for..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.requiredSkills}
                  onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
                  className="input-field"
                  placeholder="React, JavaScript, Node.js, MongoDB"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Remote, Bangalore"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 3 months, 6 months"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stipend</label>
                  <input
                    type="text"
                    value={formData.stipend}
                    onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                    className="input-field"
                    placeholder="e.g., $500/month, Unpaid"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
                  <select
                    value={formData.experienceRequired}
                    onChange={(e) => setFormData({ ...formData, experienceRequired: e.target.value })}
                    className="input-field"
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="0-1 years">0-1 years</option>
                    <option value="1-2 years">1-2 years</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary py-3 disabled:opacity-50"
                >
                  {loading ? 'Posting...' : 'Post Internship'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 btn-secondary py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedInternship && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedInternship.title}</h2>
                <p className="text-gray-600">{applications.length} Applications (Ranked by AI Match Score)</p>
              </div>
              <button
                onClick={() => setSelectedInternship(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading applications...</p>
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No applications yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((app, index) => (
                  <div key={app._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${getScoreColor(app.matchScore)}`}>
                          {app.matchScore}%
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-lg font-semibold text-gray-900">{app.applicant.name}</h3>
                            {index === 0 && app.matchScore >= 80 && (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                                Top Match
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm flex items-center mt-1">
                            <Mail className="w-4 h-4 mr-1" />
                            {app.applicant.email}
                          </p>
                          
                          <p className="text-gray-700 mt-3 text-sm">{app.aiAnalysis.reasoning}</p>

                          {app.aiAnalysis.matchedSkills?.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {app.aiAnalysis.matchedSkills.map((skill, idx) => (
                                <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                  ✓ {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col space-y-2 ml-4">
                        <button
                          onClick={() => updateApplicationStatus(app._id, 'shortlisted')}
                          disabled={app.status === 'shortlisted'}
                          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm disabled:opacity-50"
                        >
                          Shortlist
                        </button>
                        <button
                          onClick={() => updateApplicationStatus(app._id, 'rejected')}
                          disabled={app.status === 'rejected'}
                          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}