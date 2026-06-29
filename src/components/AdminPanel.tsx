import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Brain, 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ArrowLeft, 
  Loader2, 
  Eye, 
  RefreshCw, 
  ChevronRight, 
  FileText,
  UserCheck,
  MapPin,
  Sparkles,
  Search
} from 'lucide-react';
import { Appointment, AITreatmentRequest, Patient } from '../types';

interface AdminPanelProps {
  onBack: () => void;
  lang: 'en' | 'hi';
}

type AdminTab = 'appointments' | 'ai_requests' | 'patients' | 'reports';

export default function AdminPanel({ onBack, lang }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Data states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [aiRequests, setAiRequests] = useState<AITreatmentRequest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [reports, setReports] = useState<any>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Selected screenshot modal/overlay
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [resAppts, resAI, resPats, resRpts] = await Promise.all([
        fetch('/api/admin/appointments'),
        fetch('/api/admin/ai-treatments'),
        fetch('/api/admin/patients'),
        fetch('/api/admin/reports')
      ]);

      const dataAppts = await resAppts.json();
      const dataAI = await resAI.json();
      const dataPats = await resPats.json();
      const dataRpts = await resRpts.json();

      if (dataAppts.success) setAppointments(dataAppts.appointments);
      if (dataAI.success) setAiRequests(dataAI.requests);
      if (dataPats.success) setPatients(dataPats.patients);
      if (dataRpts.success) setReports(dataRpts.reports);
    } catch (e) {
      console.error('Error fetching admin clinical audit data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApproveAppointment = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}/verify`, { method: 'POST' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectAppointment = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/appointments/${id}/reject`, { method: 'POST' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveAITreatment = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/ai-treatments/${id}/verify`, { method: 'POST' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectAITreatment = async (id: string) => {
    setActionLoading(id);
    try {
      const res = await fetch(`/api/admin/ai-treatments/${id}/reject`, { method: 'POST' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  // Filtered lists
  const filteredAppointments = appointments.filter(a => 
    a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.mobileNumber.includes(searchQuery) ||
    a.transactionId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAiRequests = aiRequests.filter(r => 
    r.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.mobileNumber.includes(searchQuery) ||
    r.transactionId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.phoneNumber.includes(searchQuery)
  );

  return (
    <div className="flex-1 flex flex-col p-5 bg-slate-900 text-slate-100 relative h-full overflow-y-auto">
      {/* Admin header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center space-x-2.5">
          <button
            onClick={onBack}
            className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl shadow-sm text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-white tracking-tight">Clinical Staff Console</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Hospital Admin Portal</p>
          </div>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={loading}
          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-emerald-400 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-2">
          <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
          <span className="text-xs text-slate-400 font-bold">Synchronizing medical logs...</span>
        </div>
      ) : (
        <div className="space-y-4 flex-1 flex flex-col">
          
          {/* STATS OVERVIEW SCROLL */}
          {reports && (
            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Total Revenue</span>
                </div>
                <p className="text-xl font-black text-white">₹{reports.earnings}</p>
                <p className="text-[9px] text-slate-400 font-bold">Approved transaction sums</p>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center space-x-1.5 text-sky-400">
                  <Users className="w-4 h-4" />
                  <span className="text-[9px] font-black uppercase tracking-wider">Patients Registered</span>
                </div>
                <p className="text-xl font-black text-white">{reports.totalPatients}</p>
                <p className="text-[9px] text-slate-400 font-bold">Secure hospital profiles</p>
              </div>
            </div>
          )}

          {/* TAB BAR */}
          <div className="flex space-x-1.5 bg-slate-800 p-1 rounded-xl shrink-0">
            <button
              onClick={() => { setActiveTab('appointments'); setSearchQuery(''); }}
              className={`flex-1 py-1.5 px-1 text-[10px] font-black rounded-lg transition-all ${
                activeTab === 'appointments' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Appointments ({appointments.filter(a => a.paymentStatus === 'Pending').length})
            </button>
            <button
              onClick={() => { setActiveTab('ai_requests'); setSearchQuery(''); }}
              className={`flex-1 py-1.5 px-1 text-[10px] font-black rounded-lg transition-all ${
                activeTab === 'ai_requests' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI Requests ({aiRequests.filter(r => r.status === 'Pending').length})
            </button>
            <button
              onClick={() => { setActiveTab('patients'); setSearchQuery(''); }}
              className={`flex-1 py-1.5 px-1 text-[10px] font-black rounded-lg transition-all ${
                activeTab === 'patients' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Patients ({patients.length})
            </button>
          </div>

          {/* SEARCH BAR */}
          <div className="relative shrink-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          </div>

          {/* TAB WORKSPACE */}
          <div className="flex-grow min-h-0 overflow-y-auto space-y-3.5 pr-0.5">
            
            {/* TAB 1: CLINICAL APPOINTMENTS REVIEW */}
            {activeTab === 'appointments' && (
              filteredAppointments.length === 0 ? (
                <p className="text-center text-slate-500 font-semibold text-xs py-8">No appointments matching audit parameters.</p>
              ) : (
                filteredAppointments.slice().reverse().map((apt) => (
                  <div key={apt.id} className="bg-slate-800 border border-slate-700/80 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="font-mono text-[10px] bg-slate-700 px-2 py-0.5 rounded text-slate-300 font-black">{apt.id}</span>
                        <h4 className="text-xs font-black text-white mt-1">👤 {apt.patientName}</h4>
                        <p className="text-[10px] text-slate-400 font-medium">📞 +91 {apt.mobileNumber}</p>
                      </div>

                      <span className={`text-[8.5px] font-black px-2 py-0.5 rounded-full border ${
                        apt.paymentStatus === 'Verified'
                          ? 'bg-green-500/10 text-green-400 border-green-500/20'
                          : apt.paymentStatus === 'Pending'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {apt.paymentStatus}
                      </span>
                    </div>

                    <div className="bg-slate-900/50 p-2.5 rounded-xl text-[11px] space-y-1 text-slate-300 border border-slate-800">
                      <p>📅 Schedule: <span className="font-bold text-white">{apt.date} @ {apt.time}</span></p>
                      <p>📋 Reason: "{apt.reason}"</p>
                      <p className="font-mono text-[10px] text-sky-400">🔑 Transaction UTR: {apt.transactionId}</p>
                    </div>

                    {/* Screenshot Viewer and approvals */}
                    {apt.paymentScreenshot && (
                      <div className="space-y-3">
                        <div className="relative border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center p-1">
                          <img 
                            src={apt.paymentScreenshot} 
                            alt="Receipt" 
                            className="max-h-24 object-contain rounded cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => setSelectedImage(apt.paymentScreenshot || null)}
                          />
                          <button 
                            onClick={() => setSelectedImage(apt.paymentScreenshot || null)}
                            className="absolute bottom-2 right-2 bg-slate-800/90 hover:bg-slate-700 border border-slate-600 p-1 rounded text-[9px] text-white flex items-center space-x-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Expand</span>
                          </button>
                        </div>

                        {apt.paymentStatus === 'Pending' && (
                          <div className="flex space-x-2">
                            <button
                              disabled={actionLoading !== null}
                              onClick={() => handleApproveAppointment(apt.id)}
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10.5px] py-2 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Verify & Approve (₹300)</span>
                            </button>
                            <button
                              disabled={actionLoading !== null}
                              onClick={() => handleRejectAppointment(apt.id)}
                              className="bg-rose-600/25 hover:bg-rose-600/45 border border-rose-500/20 text-rose-400 font-black text-[10.5px] px-3.5 py-2 rounded-xl shadow-sm transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )
            )}

            {/* TAB 2: AI LIFETIME TREATMENT REVIEW */}
            {activeTab === 'ai_requests' && (
              filteredAiRequests.length === 0 ? (
                <p className="text-center text-slate-500 font-semibold text-xs py-8">No AI treatment requests found.</p>
              ) : (
                filteredAiRequests.slice().reverse().map((req) => (
                  <div key={req.id} className="bg-slate-800 border border-slate-700/80 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="font-mono text-[10px] bg-slate-700 px-2 py-0.5 rounded text-indigo-300 font-black">{req.id}</span>
                        <h4 className="text-xs font-black text-white mt-1">👤 {req.patientName}</h4>
                        <p className="text-[10px] text-slate-400 font-medium">📞 +91 {req.mobileNumber}</p>
                      </div>

                      <span className={`text-[8.5px] font-black px-2 py-0.5 rounded-full border ${
                        req.status === 'Verified'
                          ? 'bg-green-500/10 text-green-400 border-green-500/20'
                          : req.status === 'Pending'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {req.status}
                      </span>
                    </div>

                    <div className="bg-slate-900/50 p-2.5 rounded-xl text-[11px] space-y-1 text-slate-300 border border-slate-800">
                      <p>🔒 Access Request: <span className="font-bold text-white">AI Treatment Lifetime (₹700)</span></p>
                      <p className="font-mono text-[10px] text-indigo-400">🔑 Transaction UTR: {req.transactionId}</p>
                    </div>

                    {req.paymentScreenshot && (
                      <div className="space-y-3">
                        <div className="relative border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center p-1">
                          <img 
                            src={req.paymentScreenshot} 
                            alt="Receipt" 
                            className="max-h-24 object-contain rounded cursor-pointer hover:opacity-90"
                            onClick={() => setSelectedImage(req.paymentScreenshot)}
                          />
                          <button 
                            onClick={() => setSelectedImage(req.paymentScreenshot)}
                            className="absolute bottom-2 right-2 bg-slate-800/90 hover:bg-slate-700 border border-slate-600 p-1 rounded text-[9px]"
                          >
                            Expand
                          </button>
                        </div>

                        {req.status === 'Pending' && (
                          <div className="flex space-x-2">
                            <button
                              disabled={actionLoading !== null}
                              onClick={() => handleApproveAITreatment(req.id)}
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10.5px] py-2 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Verify & Approve AI (₹700)</span>
                            </button>
                            <button
                              disabled={actionLoading !== null}
                              onClick={() => handleRejectAITreatment(req.id)}
                              className="bg-rose-600/25 hover:bg-rose-600/45 border border-rose-500/20 text-rose-400 font-black text-[10.5px] px-3.5 py-2 rounded-xl shadow-sm transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )
            )}

            {/* TAB 3: PATIENT REGISTRY */}
            {activeTab === 'patients' && (
              filteredPatients.length === 0 ? (
                <p className="text-center text-slate-500 font-semibold text-xs py-8">No registered patient logs matching filter.</p>
              ) : (
                filteredPatients.map((pat) => (
                  <div key={pat.phoneNumber} className="bg-slate-800 border border-slate-700/80 rounded-2xl p-4.5 space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-black text-white">👤 {pat.name}</h4>
                      <span className={`text-[8.5px] font-black px-2 py-0.5 rounded-full border ${
                        (pat as any).aiTreatmentStatus === 'verified'
                          ? 'bg-green-500/10 text-green-400 border-green-500/20'
                          : (pat as any).aiTreatmentStatus === 'pending'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                          : 'bg-slate-700 text-slate-400 border-slate-600'
                      }`}>
                        AI Access: {(pat as any).aiTreatmentStatus || 'locked'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10.5px] text-slate-400 font-semibold">
                      <p>📞 Phone: <span className="text-white">+91 {pat.phoneNumber}</span></p>
                      <p>🎂 Age: <span className="text-white">{pat.age} yrs</span></p>
                      <p>👥 Gender: <span className="text-white">{pat.gender}</span></p>
                      <p>📅 Filed: <span className="text-white/60">{new Date(pat.registeredAt).toLocaleDateString()}</span></p>
                    </div>
                  </div>
                ))
              )
            )}

          </div>
        </div>
      )}

      {/* FULLSCREEN ZOOM IMAGE MODAL */}
      {selectedImage && (
        <div 
          onClick={() => setSelectedImage(null)} 
          className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4 cursor-pointer"
        >
          <img src={selectedImage} alt="Fullscreen Receipt Proof" className="max-w-full max-h-[80%] object-contain rounded-2xl shadow-2xl" />
          <p className="text-xs text-slate-400 font-bold mt-4 animate-pulse">Click anywhere on screen to collapse view</p>
        </div>
      )}
    </div>
  );
}
