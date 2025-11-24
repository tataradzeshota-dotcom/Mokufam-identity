import React, { useState, useEffect, useRef } from 'react';
import { AppView, Member, GeminiAnalysisResponse } from './types';
import Layout from './components/Layout';
import Camera from './components/Camera';
import MemberCard from './components/MemberCard';
import { verifyMembership } from './services/geminiService';
import { UserPlus, ShieldAlert, CheckCircle, XCircle, Loader2, Upload } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'mokufam_members_v1';

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.VERIFY);
  const [members, setMembers] = useState<Member[]>([]);
  const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);
  const [enrollmentPhoto, setEnrollmentPhoto] = useState<string | null>(null);
  const [enrollmentName, setEnrollmentName] = useState('');

  // Verification State
  const [verificationImage, setVerificationImage] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<GeminiAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // File Input Refs
  const enrollFileRef = useRef<HTMLInputElement>(null);
  const verifyFileRef = useRef<HTMLInputElement>(null);

  // Load members from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setMembers(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load members", e);
      }
    }
  }, []);

  // Save members whenever they change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(members));
  }, [members]);

  // --- File Handling ---

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        callback(base64String);
      };
      reader.readAsDataURL(file);
      // Reset value to allow selecting the same file again if needed
      e.target.value = '';
    }
  };

  // --- Enrollment Handlers ---

  const handleStartEnrollment = (photoData: string) => {
    setEnrollmentPhoto(photoData);
    setIsEnrollmentModalOpen(true);
  };

  const confirmEnrollment = () => {
    if (!enrollmentPhoto || !enrollmentName.trim()) return;

    const newMember: Member = {
      id: crypto.randomUUID(),
      name: enrollmentName.trim(),
      photoData: enrollmentPhoto,
      enrolledAt: Date.now(),
    };

    setMembers(prev => [newMember, ...prev]);
    
    // Reset form
    setIsEnrollmentModalOpen(false);
    setEnrollmentPhoto(null);
    setEnrollmentName('');
  };

  const cancelEnrollment = () => {
    setIsEnrollmentModalOpen(false);
    setEnrollmentPhoto(null);
    setEnrollmentName('');
  };

  const handleDeleteMember = (id: string) => {
    if (confirm("Are you sure you want to remove this member?")) {
      setMembers(prev => prev.filter(m => m.id !== id));
    }
  };

  // --- Verification Handlers ---

  const handleVerifyCapture = async (photoData: string) => {
    setVerificationImage(photoData);
    setVerificationResult(null);
    setIsAnalyzing(true);

    try {
      const result = await verifyMembership(photoData, members);
      setVerificationResult(result);
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetVerification = () => {
    setVerificationImage(null);
    setVerificationResult(null);
  };

  // --- Render Functions ---

  const renderManageView = () => (
    <div className="space-y-8">
      <header className="flex justify-between items-end border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-bold text-white">Family Registry</h2>
          <p className="text-slate-400 mt-2">Manage the known members of MokuFam.</p>
        </div>
        <div className="text-right">
           <span className="text-2xl font-bold text-brand-400">{members.length}</span>
           <span className="text-slate-500 ml-2">Members</span>
        </div>
      </header>

      {/* Add Member Section */}
      <section className="bg-slate-900/50 rounded-2xl p-6 border border-slate-800">
         <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
            <UserPlus className="mr-2 text-brand-400" />
            Enroll New Member
         </h3>
         
         {!isEnrollmentModalOpen ? (
            <div className="w-full flex flex-col items-center gap-6">
              <Camera onCapture={handleStartEnrollment} label="Capture & Enroll" />
              
              <div className="flex items-center w-full max-w-md">
                 <div className="h-px bg-slate-700 flex-1"></div>
                 <span className="px-4 text-slate-500 text-sm font-medium">OR</span>
                 <div className="h-px bg-slate-700 flex-1"></div>
              </div>

              <div>
                <input 
                  type="file" 
                  ref={enrollFileRef}
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => handleFileSelect(e, handleStartEnrollment)}
                />
                <button 
                  onClick={() => enrollFileRef.current?.click()}
                  className="flex items-center space-x-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 rounded-xl font-medium transition-colors border border-slate-700 hover:border-slate-600"
                >
                  <Upload size={20} />
                  <span>Upload Photo from Device</span>
                </button>
              </div>
            </div>
         ) : (
            <div className="max-w-md mx-auto bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-2xl animate-in fade-in zoom-in duration-300">
               <img src={enrollmentPhoto!} alt="Preview" className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-brand-500 mb-6" />
               <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                    <input 
                      type="text" 
                      value={enrollmentName}
                      onChange={(e) => setEnrollmentName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                      placeholder="e.g. John Doe"
                      autoFocus
                    />
                  </div>
                  <div className="flex space-x-3 pt-2">
                    <button 
                      onClick={cancelEnrollment}
                      className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={confirmEnrollment}
                      disabled={!enrollmentName.trim()}
                      className="flex-1 px-4 py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
                    >
                      Save Member
                    </button>
                  </div>
               </div>
            </div>
         )}
      </section>

      {/* List Members */}
      <section>
        <h3 className="text-xl font-semibold text-white mb-6">Current Members</h3>
        {members.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-xl">
             <p className="text-slate-500">No members enrolled yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {members.map(member => (
              <MemberCard key={member.id} member={member} onDelete={handleDeleteMember} />
            ))}
          </div>
        )}
      </section>
    </div>
  );

  const renderVerifyView = () => (
    <div className="space-y-8 max-w-2xl mx-auto">
       <div className="text-center space-y-2">
          <h2 className="text-4xl font-bold text-white tracking-tight">Identity Verification</h2>
          <p className="text-slate-400 text-lg">Scan a face or upload a photo to verify MokuFam membership.</p>
       </div>

       {!verificationImage ? (
         <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 shadow-2xl flex flex-col items-center gap-6">
            <Camera onCapture={handleVerifyCapture} label="Scan Face" />
            
            <div className="flex items-center w-full max-w-md">
                 <div className="h-px bg-slate-700 flex-1"></div>
                 <span className="px-4 text-slate-500 text-sm font-medium">OR</span>
                 <div className="h-px bg-slate-700 flex-1"></div>
            </div>

            <div>
              <input 
                type="file" 
                ref={verifyFileRef}
                className="hidden" 
                accept="image/*"
                onChange={(e) => handleFileSelect(e, handleVerifyCapture)}
              />
              <button 
                onClick={() => verifyFileRef.current?.click()}
                className="flex items-center space-x-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 rounded-xl font-medium transition-colors border border-slate-700 hover:border-slate-600"
              >
                <Upload size={20} />
                <span>Upload Photo for Verification</span>
              </button>
            </div>

            <p className="text-center text-slate-500 text-sm mt-2">
              <ShieldAlert className="inline w-4 h-4 mr-1 align-text-bottom" />
              Images are processed securely using AI.
            </p>
         </div>
       ) : (
         <div className="bg-slate-800 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="relative aspect-video bg-black">
              <img src={verificationImage} alt="Scanned" className="w-full h-full object-contain opacity-50" />
              
              {isAnalyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                   <Loader2 className="w-16 h-16 text-brand-400 animate-spin mb-4" />
                   <p className="text-brand-100 font-medium animate-pulse">Analyzing biometrics...</p>
                </div>
              )}

              {!isAnalyzing && verificationResult && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
                    {verificationResult.match ? (
                      <div className="text-center space-y-4">
                        <div className="mx-auto bg-green-500/20 p-4 rounded-full w-24 h-24 flex items-center justify-center border-2 border-green-500 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                           <CheckCircle className="w-12 h-12 text-green-500" />
                        </div>
                        <div>
                          <h3 className="text-3xl font-bold text-white mb-1">Access Granted</h3>
                          <p className="text-green-400 font-mono text-lg">Member: {verificationResult.memberName}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-4">
                         <div className="mx-auto bg-red-500/20 p-4 rounded-full w-24 h-24 flex items-center justify-center border-2 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                           <XCircle className="w-12 h-12 text-red-500" />
                        </div>
                        <div>
                          <h3 className="text-3xl font-bold text-white mb-1">Access Denied</h3>
                          <p className="text-red-400 font-mono text-lg">Not a MokuFam Member</p>
                        </div>
                      </div>
                    )}
                 </div>
              )}
            </div>

            {!isAnalyzing && verificationResult && (
              <div className="p-6 bg-slate-900 border-t border-slate-700">
                <div className="flex justify-between items-start mb-4 text-sm">
                   <div className="space-y-1">
                      <p className="text-slate-400">Confidence</p>
                      <p className={`font-bold ${verificationResult.match ? 'text-green-400' : 'text-red-400'}`}>{verificationResult.confidence}</p>
                   </div>
                   <div className="space-y-1 text-right max-w-[70%]">
                      <p className="text-slate-400">Analysis</p>
                      <p className="text-slate-200">{verificationResult.reasoning}</p>
                   </div>
                </div>
                <button 
                  onClick={resetVerification}
                  className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all border border-slate-700 hover:border-slate-500"
                >
                  Verify Another Person
                </button>
              </div>
            )}
         </div>
       )}
    </div>
  );

  return (
    <Layout currentView={currentView} onChangeView={setCurrentView}>
      {currentView === AppView.VERIFY ? renderVerifyView() : renderManageView()}
    </Layout>
  );
}

export default App;