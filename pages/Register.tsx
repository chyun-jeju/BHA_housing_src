import React, { useState } from 'react';
import { registerUser, checkEmailDuplicate } from '../services/mockService';
import { ArrowLeft, Loader2, CheckSquare, Square, FileText, Check, AlertCircle } from 'lucide-react';

interface RegisterProps {
  onBack: () => void;
}

const Register: React.FC<RegisterProps> = ({ onBack }) => {
  const [step, setStep] = useState<'AGREEMENT' | 'FORM'>('AGREEMENT');
  const [agreed, setAgreed] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
    address: '',
    contact: '',
    affiliation: ''
  });
  
  // Email Verification States
  const [emailCheckStatus, setEmailCheckStatus] = useState<'IDLE' | 'CHECKING' | 'AVAILABLE' | 'DUPLICATE'>('IDLE');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // --- Step 1: Privacy Policy Logic ---
  
  const handleAgreementNext = () => {
    if (!agreed) {
      alert('개인정보 수집 및 이용에 동의해야 가입할 수 있습니다.');
      return;
    }
    setStep('FORM');
  };

  // --- Step 2: Form Logic ---

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    
    // If Email changes, reset the check status
    if (e.target.name === 'email') {
      setEmailCheckStatus('IDLE');
    }
  };

  const handleCheckEmail = async () => {
    if (!formData.email.trim()) {
      alert('이메일을 입력해주세요.');
      return;
    }
    // Basic email regex pattern
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(formData.email)) {
      alert('올바른 이메일 형식이 아닙니다.');
      return;
    }

    setEmailCheckStatus('CHECKING');
    try {
      const isDuplicate = await checkEmailDuplicate(formData.email);
      if (isDuplicate) {
        setEmailCheckStatus('DUPLICATE');
      } else {
        setEmailCheckStatus('AVAILABLE');
      }
    } catch (error) {
      console.error(error);
      alert('중복 확인 중 오류가 발생했습니다.');
      setEmailCheckStatus('IDLE');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Manual Validation
    if (!formData.displayName.trim()) { alert('이름을 입력해주세요.'); return; }
    if (!formData.affiliation.trim()) { alert('소속을 입력해주세요.'); return; }
    if (!formData.address.trim()) { alert('주소를 입력해주세요.'); return; }
    if (!formData.contact.trim()) { alert('연락처를 입력해주세요.'); return; }
    
    if (!formData.email.trim()) { alert('ID(이메일)를 입력해주세요.'); return; }
    if (emailCheckStatus !== 'AVAILABLE') {
      alert('ID(이메일) 중복확인을 진행해주세요.');
      return;
    }

    if (!formData.password) { alert('비밀번호를 입력해주세요.'); return; }
    
    if (formData.password.length < 6) {
      alert('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        email: formData.email,
        password: formData.password,
        displayName: formData.displayName,
        address: formData.address,
        contact: formData.contact,
        affiliation: formData.affiliation
      });
      setSuccess(true);
    } catch (error: any) {
      console.error(error);
      alert(error.message || '가입 신청 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 max-w-md mx-auto text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <Check className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="text-lg leading-6 font-medium text-gray-900">가입 신청 완료</h3>
          <p className="mt-2 text-sm text-gray-500">
            회원가입 신청이 완료되었습니다.<br />
            관리자의 승인 후 로그인이 가능합니다.
          </p>
          <button
            onClick={onBack}
            className="mt-6 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-[#005841] text-base font-medium text-white hover:bg-[#004533] focus:outline-none sm:text-sm"
          >
            로그인 화면으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  // --- Render Step 1: Privacy Agreement ---
  if (step === 'AGREEMENT') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="flex items-center justify-center mb-6">
            <button onClick={onBack} className="flex items-center text-gray-500 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5 mr-1" />
              로그인으로 돌아가기
            </button>
          </div>
          <h2 className="text-center text-3xl font-extrabold text-[#005841]">약관 동의</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            서비스 이용을 위해 아래 약관에 동의해주세요.
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <div className="mb-6">
              <div className="flex items-center mb-2">
                <FileText className="h-5 w-5 text-[#005841] mr-2" />
                <h3 className="text-lg font-medium text-gray-900">개인정보 수집 및 이용 동의</h3>
              </div>
              <div className="h-64 overflow-y-auto bg-gray-50 p-4 rounded-md border border-gray-200 text-sm text-gray-600 leading-relaxed">
                <p className="font-bold mb-2">[개인정보 수집 및 이용 목적]</p>
                <p className="mb-4">BHA 사택관리 서비스 제공, 본인 확인, 시설 민원 처리 및 결과 통보, 고지사항 전달 등을 위해 아래와 같이 개인정보를 수집 및 이용합니다.</p>
                
                <p className="font-bold mb-2">[수집하는 개인정보 항목]</p>
                <ul className="list-disc pl-5 mb-4">
                  <li>필수항목: 이름, 아이디(이메일), 비밀번호, 주소(동/호수), 연락처, 소속</li>
                </ul>

                <p className="font-bold mb-2">[보유 및 이용 기간]</p>
                <p className="mb-4">회원 탈퇴 시까지 보유합니다. 단, 관계 법령에 따라 일정 기간 보존이 필요한 경우 해당 기간 동안 보관합니다.</p>

                <p className="font-bold mb-2">[동의 거부 권리]</p>
                <p>귀하는 개인정보 수집 및 이용에 거부할 권리가 있으며, 동의 거부 시 회원가입 및 서비스 이용이 제한될 수 있습니다.</p>
              </div>
            </div>

            <div 
              className="flex items-center p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => setAgreed(!agreed)}
            >
              {agreed ? (
                <CheckSquare className="h-6 w-6 text-[#005841] mr-3 flex-shrink-0" />
              ) : (
                <Square className="h-6 w-6 text-gray-400 mr-3 flex-shrink-0" />
              )}
              <span className={`text-sm font-medium ${agreed ? 'text-[#005841]' : 'text-gray-700'}`}>
                위 개인정보 수집 및 이용에 동의합니다. (필수)
              </span>
            </div>

            <button
              onClick={handleAgreementNext}
              disabled={!agreed}
              className="mt-6 w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#005841] hover:bg-[#004533] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#005841] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              다음 단계로
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Render Step 2: Input Form ---
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-center mb-6">
          <button onClick={() => setStep('AGREEMENT')} className="flex items-center text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5 mr-1" />
            이전 단계로
          </button>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-[#005841]">회원정보 입력</h2>
        <p className="mt-2 text-center text-sm text-gray-600">필수 정보를 모두 입력해주세요.</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">이름 (필수)</label>
              <input name="displayName" type="text" value={formData.displayName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#005841] focus:border-[#005841] sm:text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">소속 (필수, 예: BHA, 캐논스 등)</label>
              <input name="affiliation" type="text" placeholder="예: BHA" value={formData.affiliation} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#005841] focus:border-[#005841] sm:text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">주소 (필수)</label>
              <input name="address" type="text" placeholder="동/호수 포함" value={formData.address} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#005841] focus:border-[#005841] sm:text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">연락처 (필수)</label>
              <input name="contact" type="tel" placeholder="010-0000-0000" value={formData.contact} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#005841] focus:border-[#005841] sm:text-sm" />
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
               <label className="block text-sm font-medium text-gray-700">ID (이메일)</label>
               <div className="mt-1 flex rounded-md shadow-sm">
                 <input 
                   name="email" 
                   type="email" 
                   value={formData.email} 
                   onChange={handleChange} 
                   className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md border border-gray-300 focus:ring-[#005841] focus:border-[#005841] sm:text-sm" 
                   placeholder="user@branksome.asia"
                 />
                 <button
                   type="button"
                   onClick={handleCheckEmail}
                   disabled={emailCheckStatus === 'CHECKING' || !formData.email}
                   className="inline-flex items-center px-4 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-[#005841] focus:border-[#005841]"
                 >
                   {emailCheckStatus === 'CHECKING' ? (
                     <Loader2 className="w-4 h-4 animate-spin" />
                   ) : '중복확인'}
                 </button>
               </div>
               {/* Email Validation Message */}
               <div className="mt-2 text-sm">
                 {emailCheckStatus === 'AVAILABLE' && (
                   <p className="text-green-600 flex items-center">
                     <Check className="w-4 h-4 mr-1" /> 사용 가능한 이메일입니다.
                   </p>
                 )}
                 {emailCheckStatus === 'DUPLICATE' && (
                   <p className="text-red-600 flex items-center">
                     <AlertCircle className="w-4 h-4 mr-1" /> 이미 등록된 이메일입니다.
                   </p>
                 )}
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">비밀번호 (6자 이상)</label>
              <input name="password" type="password" value={formData.password} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#005841] focus:border-[#005841] sm:text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">비밀번호 확인</label>
              <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#005841] focus:border-[#005841] sm:text-sm" />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || emailCheckStatus !== 'AVAILABLE'}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#005841] hover:bg-[#004533] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#005841] disabled:opacity-50 disabled:bg-gray-400"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                    가입 신청 중...
                  </>
                ) : '가입 신청'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;