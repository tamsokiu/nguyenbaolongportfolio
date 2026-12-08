import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import { Send, CheckCircle2, MapPin, Mail, Download, ArrowUpRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';

const EMAILJS_SERVICE_ID = 'service_rusa9af';
const EMAILJS_TEMPLATE_ID = 'template_8h4nufu';
const EMAILJS_PUBLIC_KEY = 'GZhQhucYn5lxX6cvt';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const INITIAL_FORM_DATA: ContactFormData = {
  name: '',
  email: '',
  subject: '',
  message: ''
};

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_FORM_DATA);
  const [lastSentData, setLastSentData] = useState<ContactFormData | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedSubject = formData.subject.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMessage('Vui lòng nhập đầy đủ Họ và tên, Email liên hệ và Nội dung tin nhắn.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Địa chỉ email không đúng định dạng. Vui lòng kiểm tra lại.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);

    const templateParams = {
      name: trimmedName,
      email: trimmedEmail,
      subject: trimmedSubject || 'Liên hệ trực tiếp',
      message: trimmedMessage
    };

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams,
        { publicKey: EMAILJS_PUBLIC_KEY }
      );

      setLastSentData({
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage
      });
      setFormData(INITIAL_FORM_DATA);
      setSubmitted(true);
    } catch (err) {
      console.error('Lỗi gửi email qua EmailJS:', err);
      setErrorMessage('Gửi tin nhắn chưa thành công. Vui lòng kiểm tra lại kết nối hoặc thử lại sau ít phút.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadMessageReceipt = () => {
    const receiptData = lastSentData ?? formData;
    const content = `NGUYỄN BẢO LONG // THÔNG BÁO GỬI TIN NHẮN LIÊN HỆ
==================================================
Thời gian: ${new Date().toLocaleString('vi-VN')}
Mã tham chiếu: NBL-MSG-${Math.floor(100000 + Math.random() * 900000)}

NGƯỜI GỬI:
Họ và tên: ${receiptData.name}
Email liên hệ: ${receiptData.email}
Chủ đề trao đổi: ${receiptData.subject || 'Liên hệ chung'}

NỘI DUNG TIN NHẮN:
${receiptData.message}

==================================================
NGƯỜI NHẬN:
Nguyễn Bảo Long
Sinh viên CNTT · Trường Đại học Hải Phòng
Email: ${PERSONAL_INFO.email}
Khu vực: ${PERSONAL_INFO.location}
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Tin_Nhan_Gui_Nguyen_Bao_Long.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="contact-form" className="py-20 md:py-28 bg-[#ffffff] dark:bg-[#000000] border-t border-[#e5e5e5] dark:border-[#262626] transition-colors duration-200 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-[72px]">
        
        {/* Header mục Liên hệ cuối trang */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#000000] dark:border-[#ffffff]">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24]">
                TRANG 07 / KẾT NỐI &amp; LIÊN HỆ
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#f59e0b] text-black rounded-[0.125rem]">
                TRỰC TIẾP
              </span>
            </div>
            <h2 className="mt-2 text-headline-lg text-[#000000] dark:text-[#ffffff] uppercase tracking-[-0.03em] font-editorial">
              Gửi Lời Nhắn Trực Tiếp
            </h2>
          </div>

          <p className="text-sm md:text-base text-[#4c4546] dark:text-[#a3a3a3] max-w-md font-normal leading-relaxed">
            Sẵn sàng kết nối và trao đổi về học tập, các dự án công nghệ mã nguồn mở hoặc cơ hội thực tập, việc làm CNTT cùng Nguyễn Bảo Long.
          </p>
        </div>

        {/* Khung nội dung gửi tin nhắn và thông tin kết nối */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form liên hệ */}
          <div className="lg:col-span-8 bg-[#faf9f9] dark:bg-[#0f0f0f] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] p-6 sm:p-10 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center flex flex-col items-center">
                <div className="w-14 h-14 rounded-[0.25rem] bg-gradient-to-br from-[#fbbf24] to-[#f97316] text-black flex items-center justify-center mb-4 shadow-sm">
                  <CheckCircle2 className="w-7 h-7 text-black" />
                </div>
                <h4 className="font-editorial text-xl font-bold text-black dark:text-white">
                  Tin nhắn đã được gửi thành công! Cảm ơn bạn đã liên hệ.
                </h4>
                <p className="mt-2 text-xs text-[#4c4546] dark:text-[#a3a3a3] max-w-md leading-relaxed">
                  Cảm ơn bạn <span className="font-semibold text-black dark:text-white">{lastSentData?.name}</span>. Mình sẽ phản hồi qua email <span className="font-semibold text-black dark:text-white">{lastSentData?.email}</span> trong thời gian sớm nhất.
                </p>
                
                <div className="mt-6 flex flex-wrap gap-3 justify-center">
                  <button
                    type="button"
                    onClick={handleDownloadMessageReceipt}
                    className="editorial-btn-primary text-xs uppercase cursor-pointer flex items-center gap-2 py-2.5 px-5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải bản sao tin nhắn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setErrorMessage(null);
                    }}
                    className="editorial-btn-secondary text-xs uppercase cursor-pointer py-2.5 px-5"
                  >
                    <span>Gửi tin nhắn khác</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contact-name-input" className="text-label-caps text-black dark:text-white block mb-2 font-mono">
                      HỌ VÀ TÊN BẠN *
                    </label>
                    <input
                      id="contact-name-input"
                      name="name"
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errorMessage) setErrorMessage(null);
                      }}
                      className="w-full px-4 py-3 text-xs bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email-input" className="text-label-caps text-black dark:text-white block mb-2 font-mono">
                      EMAIL LIÊN HỆ *
                    </label>
                    <input
                      id="contact-email-input"
                      name="email"
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errorMessage) setErrorMessage(null);
                      }}
                      className="w-full px-4 py-3 text-xs bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject-input" className="text-label-caps text-black dark:text-white block mb-2 font-mono">
                    CHỦ ĐỀ TRAO ĐỔI
                  </label>
                  <input
                    id="contact-subject-input"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => {
                      setFormData({ ...formData, subject: e.target.value });
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full px-4 py-3 text-xs bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message-input" className="text-label-caps text-black dark:text-white block mb-2 font-mono">
                    NỘI DUNG TIN NHẮN *
                  </label>
                  <textarea
                    id="contact-message-input"
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData({ ...formData, message: e.target.value });
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="w-full px-4 py-3 text-xs bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-black dark:text-white focus:outline-none focus:border-[#ea580c] dark:focus:border-[#f59e0b] transition-colors leading-relaxed"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 rounded-[0.25rem] bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="editorial-btn-primary text-xs uppercase cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 py-3 px-6 shadow-sm hover:shadow"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'ĐANG GỬI TIN NHẮN...' : 'GỬI TIN NHẮN'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Thông tin tọa độ & Mạng xã hội bên cạnh */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Card thông tin liên lạc trực tiếp */}
            <div className="p-6 bg-white dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] shadow-sm">
              <span className="text-label-caps text-[#808080] block mb-4">
                THÔNG TIN TRỰC TIẾP
              </span>
              
              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#d97706] dark:text-[#f59e0b] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[#808080] dark:text-[#a3a3a3] block text-[11px]">Email cá nhân</span>
                    <a href={`mailto:${PERSONAL_INFO.email}`} className="font-semibold text-black dark:text-white hover:text-[#c2410c] dark:hover:text-[#fbbf24] hover:underline font-mono transition-colors">
                      {PERSONAL_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#d97706] dark:text-[#f59e0b] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[#808080] dark:text-[#a3a3a3] block text-[11px]">Quê quán &amp; Khu vực</span>
                    <span className="font-semibold text-black dark:text-white">
                      {PERSONAL_INFO.location}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mạng xã hội */}
            <div className="p-6 bg-[#f2f2f2] dark:bg-[#141414] border border-[#e5e5e5] dark:border-[#262626] rounded-[0.25rem] shadow-sm">
              <span className="text-label-caps text-[#c2410c] dark:text-[#fbbf24] font-bold block mb-4">
                KẾT NỐI MẠNG XÃ HỘI
              </span>

              <div className="space-y-3">
                <a
                  href={PERSONAL_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-xs font-semibold text-black dark:text-white hover:bg-[#f59e0b] hover:text-black hover:border-[#d97706] dark:hover:bg-[#f59e0b] dark:hover:text-black dark:hover:border-[#f59e0b] transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    <span>Facebook</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#808080] group-hover:text-black dark:group-hover:text-black" />
                </a>

                <a
                  href={PERSONAL_INFO.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-xs font-semibold text-black dark:text-white hover:bg-[#f59e0b] hover:text-black hover:border-[#d97706] dark:hover:bg-[#f59e0b] dark:hover:text-black dark:hover:border-[#f59e0b] transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.97-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                    </svg>
                    <span>TikTok</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#808080] group-hover:text-black dark:group-hover:text-black" />
                </a>

                <a
                  href={PERSONAL_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-white dark:bg-[#1a1a1a] border border-[#e5e5e5] dark:border-[#333333] rounded-[0.25rem] text-xs font-semibold text-black dark:text-white hover:bg-[#f59e0b] hover:text-black hover:border-[#d97706] dark:hover:bg-[#f59e0b] dark:hover:text-black dark:hover:border-[#f59e0b] transition-all group"
                >
                  <div className="flex items-center gap-2.5">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                    </svg>
                    <span>GitHub</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#808080] group-hover:text-black dark:group-hover:text-black" />
                </a>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e5e5e5] dark:border-[#262626] text-[11px] text-[#808080] dark:text-[#a3a3a3] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d97706] dark:text-[#f59e0b]" />
                <span>Kênh mạng xã hội chính thức của Bảo Long</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
