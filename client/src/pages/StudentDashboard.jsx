import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { internshipAPI, applicationAPI } from '../utils/api';
import { Upload, Briefcase, TrendingUp, CheckCircle, XCircle, Sparkles } from 'lucide-react';
import Watermark from '../components/Watermark';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [matchPrediction, setMatchPrediction] = useState(null);
  const [hasResume, setHasResume] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('browse');

  useEffect(() => {
    loadInternships();
    loadApplications();
    checkResume();
  }, []);

  const checkResume = () => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    console.log('👤 Current user:', savedUser);
    setHasResume(!!savedUser?.resumeUrl);
  };

  const loadInternships = async () => {
    try {
      console.log('📋 Loading internships...');
      const response = await internshipAPI.getAll();
      console.log('✅ Internships loaded:', response.data.internships);
      setInternships(response.data.internships);
    } catch (error) {
      console.error('❌ Failed to load internships:', error);
    }
  };

  const loadApplications = async () => {
    try {
      console.log('📝 Loading applications...');
      const response = await applicationAPI.getMyApplications();
      console.log('✅ Applications loaded:', response.data.applications);
      setMyApplications(response.data.applications);
    } catch (error) {
      console.error('❌ Failed to load applications:', error);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    console.log('📁 File selected:', file);
    
    if (!file) {
      console.log('❌ No file selected');
      return;
    }

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      console.log('❌ Wrong file type:', file.type);
      return;
    }

    console.log('✅ Valid PDF file, uploading...');
    setLoading(true);
    
    try {
      console.log('🚀 Calling API...');
      const response = await applicationAPI.uploadResume(file);
      console.log('✅ API Response:', response.data);
      
      alert('Resume uploaded successfully!');
      setHasResume(true);
      
      const savedUser = JSON.parse(localStorage.getItem('user'));
      savedUser.resumeUrl = 'uploaded';
      localStorage.setItem('user', JSON.stringify(savedUser));
      console.log('✅ User updated in localStorage');
    } catch (error) {
      console.error('❌ Upload error:', error);
      console.error('❌ Error response:', error.response);
      alert('Failed to upload resume: ' + (error.response?.data?.error || error.message || 'Unknown error'));
    }
    setLoading(false);
  };

  const predictMatch = async (internship) => {
    if (!hasResume) {
      alert('Please upload your resume first');
      return;
    }

    console.log('🔮 Predicting match for:', internship.title);
    setLoading(true);
    setSelectedInternship(internship);
    
    try {
      console.log('🤖 Calling AI matcher...');
      const response = await applicationAPI.predictMatch(internship._id);
      console.log('✅ Match prediction:', response.data);
      setMatchPrediction(response.data);
    } catch (error) {
      console.error('❌ Match prediction error:', error);
      alert('Failed to predict match: ' + (error.response?.data?.error || 'Unknown error'));
      setSelectedInternship(null);
    }
    setLoading(false);
  };

  const applyToInternship = async () => {
    if (!selectedInternship || !matchPrediction) return;

    console.log('📤 Applying to:', selectedInternship.title);
    setLoading(true);
    
    try {
      const response = await applicationAPI.apply(selectedInternship._id, {});
      console.log('✅ Application submitted:', response.data);
      alert('Application submitted successfully!');
      setSelectedInternship(null);
      setMatchPrediction(null);
      loadApplications();
      loadInternships();
    } catch (error) {
      console.error('❌ Application error:', error);
      alert('Failed to apply: ' + (error.response?.data?.error || 'Unknown error'));
    }
    setLoading(false);
  };

  const getMatchColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMatchBg = (score) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Watermark */}
      <Watermark />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
          <p className="text-gray-600 mt-1">Find your perfect internship with AI-powered matching</p>
        </div>

        {!hasResume && (
          <div className="card mb-8 bg-primary-50 border-primary-200">
            <div className="flex items-start space-x-4">
              <Upload className="w-12 h-12 text-primary-600" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Your Resume</h3>
                <p className="text-gray-600 mb-4">
                  Upload your resume to get AI-powered match scores and personalized recommendations
                </p>
                <label className="btn-primary cursor-pointer inline-block">
                  {loading ? 'Uploading...' : 'Upload Resume (PDF)'}
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleResumeUpload}
                    className="hidden"
                    disabled={loading}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {hasResume && (
          <div className="card mb-8 bg-green-50 border-green-200">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="text-green-900 font-medium">Resume uploaded successfully!</p>
                <p className="text-green-700 text-sm">You can now check match scores and apply to internships</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex space-x-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('browse')}
            className={`pb-3 px-1 font-medium transition-colors ${
              activeTab === 'browse'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Browse Internships
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`pb-3 px-1 font-medium transition-colors ${
              activeTab === 'applications'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Applications ({myApplications.length})
          </button>
        </div>

        {activeTab === 'browse' && (
          <div className="grid gap-6">
            {internships.length === 0 ? (
              <div className="card text-center py-12">
                <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No internships available</h3>
                <p className="text-gray-600">Check back later for new opportunities</p>
              </div>
            ) : (
              internships.map((internship) => (
                <div key={internship._id} className="card hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900">{internship.title}</h3>
                      <p className="text-primary-600 font-medium mt-1">{internship.company}</p>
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
                      </div>
                    </div>

                    <button
                      onClick={() => predictMatch(internship)}
                      disabled={!hasResume || loading}
                      className="btn-primary ml-4 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Check Match</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="grid gap-6">
            {myApplications.length === 0 ? (
              <div className="card text-center py-12">
                <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
                <p className="text-gray-600">Start applying to internships to see them here</p>
              </div>
            ) : (
              myApplications.map((app) => (
                <div key={app._id} className="card">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {app.internship.title}
                      </h3>
                      <p className="text-primary-600 font-medium mt-1">{app.internship.company}</p>
                      
                      <div className="mt-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600">Match Score:</span>
                          <span className={`text-2xl font-bold ${getMatchColor(app.matchScore)}`}>
                            {app.matchScore}%
                          </span>
                        </div>
                        
                        {app.aiAnalysis.reasoning && (
                          <p className="text-sm text-gray-600 mt-2">
                            {app.aiAnalysis.reasoning}
                          </p>
                        )}
                      </div>

                      {app.status === 'rejected' && app.rejectionFeedback && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm text-red-700">
                            <strong>Feedback:</strong> {app.rejectionFeedback}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="ml-4">
                      <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                        app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        app.status === 'shortlisted' ? 'bg-green-100 text-green-800' :
                        app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {matchPrediction && selectedInternship && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Match Analysis: {selectedInternship.title}
            </h2>

            <div className={`p-6 rounded-xl border-2 mb-6 ${getMatchBg(matchPrediction.matchScore)}`}>
              <div className="text-center">
                <div className={`text-5xl font-bold mb-2 ${getMatchColor(matchPrediction.matchScore)}`}>
                  {matchPrediction.matchScore}%
                </div>
                <p className="text-gray-700 font-medium">Match Score</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">AI Analysis</h3>
                <p className="text-gray-700">{matchPrediction.aiAnalysis.reasoning}</p>
              </div>

              {matchPrediction.aiAnalysis.matchedSkills?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    Matched Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {matchPrediction.aiAnalysis.matchedSkills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {matchPrediction.aiAnalysis.missingSkills?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <XCircle className="w-5 h-5 text-red-600 mr-2" />
                    Missing Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {matchPrediction.aiAnalysis.missingSkills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {matchPrediction.aiAnalysis.recommendations && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                    Recommendations
                  </h3>
                  <p className="text-gray-700">{matchPrediction.aiAnalysis.recommendations}</p>
                </div>
              )}
            </div>

            <div className="flex space-x-4 mt-8">
              <button
                onClick={applyToInternship}
                disabled={loading}
                className="flex-1 btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Applying...' : 'Apply Now'}
              </button>
              <button
                onClick={() => {
                  setSelectedInternship(null);
                  setMatchPrediction(null);
                }}
                className="flex-1 btn-secondary py-3"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}