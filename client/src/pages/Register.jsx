import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Building, AlertCircle, ArrowRight, Check, Zap, Briefcase, GraduationCap } from 'lucide-react';
import Watermark from '../components/Watermark';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    companyName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [step, setStep] = useState(1);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRoleSelect = (role) => {
    setFormData({ ...formData, role });
    setTimeout(() => setStep(2), 400);
  };

  const handleBack = () => {
    setStep(1);
    setFormData({ ...formData, role: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.role === 'employer' && !formData.companyName) {
      setError('Company name is required for employers');
      setLoading(false);
      return;
    }

    const result = await register(formData);
    
    if (result.success) {
      navigate(formData.role === 'student' ? '/student/dashboard' : '/employer/dashboard');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      <Watermark />
      
      {/* Animated Background */}
      <div className="fixed inset-0 opacity-30">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Noise Texture */}
      <div className="fixed inset-0 opacity-[0.015]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
      }}></div>

      <div className="relative min-h-screen flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <span className="text-3xl font-bold text-white tracking-tight">
                SkillSync<span className="text-cyan-400">AI</span>
              </span>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center space-x-3 bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-full px-6 py-3">
              <div className={`flex items-center space-x-2 transition-all duration-300 ${step >= 1 ? 'opacity-100' : 'opacity-40'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  step >= 1 ? 'bg-cyan-500/20 border-cyan-500' : 'bg-slate-800 border-slate-600'
                }`}>
                  {step > 1 ? <Check className="w-4 h-4 text-cyan-400" /> : <span className="text-white text-sm font-semibold">1</span>}
                </div>
                <span className="text-white text-sm font-medium hidden sm:block">Role</span>
              </div>
              
              <div className={`w-16 h-0.5 transition-all duration-300 ${step >= 2 ? 'bg-cyan-500' : 'bg-slate-700'}`}></div>
              
              <div className={`flex items-center space-x-2 transition-all duration-300 ${step >= 2 ? 'opacity-100' : 'opacity-40'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  step >= 2 ? 'bg-cyan-500/20 border-cyan-500' : 'bg-slate-800 border-slate-600'
                }`}>
                  <span className="text-white text-sm font-semibold">2</span>
                </div>
                <span className="text-white text-sm font-medium hidden sm:block">Details</span>
              </div>
            </div>
          </div>

          {/* Main Card */}
          <div className="relative group">
            {/* Glow */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-2xl opacity-20 blur group-hover:opacity-30 transition duration-500"></div>
            
            {/* Card */}
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
              {/* Step 1: Role Selection */}
              {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Choose your path</h2>
                    <p className="text-slate-400">Select how you'll be using SkillSync AI</p>
                  </div>

                  <div className="grid gap-4">
                    {/* Student Card */}
                    <button
                      onClick={() => handleRoleSelect('student')}
                      className="group relative p-6 bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/50 hover:border-cyan-500/50 rounded-xl transition-all duration-300 text-left overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="relative flex items-center space-x-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:scale-110 transition-transform duration-300">
                          <GraduationCap className="w-8 h-8 text-white" />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-1.5 group-hover:text-cyan-400 transition-colors">
                            I'm a Student
                          </h3>
                          <p className="text-slate-400 text-sm leading-relaxed">
                            Find internships with AI-powered matching, get instant feedback, and discover opportunities that fit your skills.
                          </p>
                          
                          <div className="flex flex-wrap gap-2 mt-3">
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-cyan-500/10 text-cyan-400 text-xs font-medium">
                              Resume Analysis
                            </span>
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-cyan-500/10 text-cyan-400 text-xs font-medium">
                              Smart Matching
                            </span>
                          </div>
                        </div>
                        
                        <ArrowRight className="w-6 h-6 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                      </div>
                    </button>

                    {/* Employer Card */}
                    <button
                      onClick={() => handleRoleSelect('employer')}
                      className="group relative p-6 bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/50 hover:border-purple-500/50 rounded-xl transition-all duration-300 text-left overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="relative flex items-center space-x-5">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform duration-300">
                          <Briefcase className="w-8 h-8 text-white" />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-1.5 group-hover:text-purple-400 transition-colors">
                            I'm an Employer
                          </h3>
                          <p className="text-slate-400 text-sm leading-relaxed">
                            Hire top talent with AI-ranked applicants, save 90% screening time, and find candidates that truly fit.
                          </p>
                          
                          <div className="flex flex-wrap gap-2 mt-3">
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-purple-500/10 text-purple-400 text-xs font-medium">
                              Ranked Applicants
                            </span>
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-purple-500/10 text-purple-400 text-xs font-medium">
                              Smart Filtering
                            </span>
                          </div>
                        </div>
                        
                        <ArrowRight className="w-6 h-6 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Form */}
              {step === 2 && (
                <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Complete your profile</h2>
                    <p className="text-slate-400 text-sm">Fill in your details to get started</p>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start space-x-3 animate-shake">
                      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-red-200 font-medium">Registration failed</p>
                        <p className="text-xs text-red-300/80 mt-1">{error}</p>
                      </div>
                    </div>
                  )}

                  {/* Name */}
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium text-slate-300">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
                        focusedField === 'name' ? 'text-cyan-400' : 'text-slate-500'
                      }`}>
                        <User className="w-5 h-5" />
                      </div>
                      <input
                        id="name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('name')}
                        onBlur={() => setFocusedField('')}
                        className="w-full pl-11 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>

                  {/* Company Name (Employer) */}
                  {formData.role === 'employer' && (
                    <div className="space-y-2 animate-slide-down">
                      <label htmlFor="companyName" className="block text-sm font-medium text-slate-300">
                        Company Name
                      </label>
                      <div className="relative">
                        <div className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
                          focusedField === 'company' ? 'text-purple-400' : 'text-slate-500'
                        }`}>
                          <Building className="w-5 h-5" />
                        </div>
                        <input
                          id="companyName"
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleChange}
                          onFocus={() => setFocusedField('company')}
                          onBlur={() => setFocusedField('')}
                          className="w-full pl-11 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                          placeholder="Your Company"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
                        focusedField === 'email' ? 'text-blue-400' : 'text-slate-500'
                      }`}>
                        <Mail className="w-5 h-5" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField('')}
                        className="w-full pl-11 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                      Password
                    </label>
                    <div className="relative">
                      <div className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
                        focusedField === 'password' ? 'text-purple-400' : 'text-slate-500'
                      }`}>
                        <Lock className="w-5 h-5" />
                      </div>
                      <input
                        id="password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField('')}
                        className="w-full pl-11 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                        placeholder="Create a strong password"
                        minLength="6"
                        required
                      />
                    </div>
                    <p className="text-xs text-slate-500">Minimum 6 characters</p>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={handleBack}
                      className="px-6 py-3 bg-slate-800/50 hover:bg-slate-800 text-white font-medium rounded-xl border border-slate-700/50 transition-all"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="group flex-1 relative py-3.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 text-white font-semibold rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/30 disabled:opacity-50"
                    >
                      <span className="relative z-10 flex items-center justify-center">
                        {loading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Creating account...
                          </>
                        ) : (
                          <>
                            Create Account
                            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </button>
                  </div>
                </form>
              )}

              {/* Sign In Link */}
              {step === 2 && (
                <div className="mt-8 pt-6 border-t border-slate-700/50 text-center">
                  <p className="text-sm text-slate-400">
                    Already have an account?{' '}
                    <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center group">
                      Sign in
                      <ArrowRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-slate-500 mt-8">
            By creating an account, you agree to our Terms and Privacy Policy
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-3px); }
          20%, 40%, 60%, 80% { transform: translateX(3px); }
        }

        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
        .animate-slide-down { animation: slide-down 0.3s ease-out; }
        .animate-shake { animation: shake 0.5s; }
      `}</style>
    </div>
  );
}