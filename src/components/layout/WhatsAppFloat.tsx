import { useSettings } from '@/hooks';
import { whatsappHref } from '@/utils';

export function WhatsAppFloat() {
  const s = useSettings();
  return (
    <a
      href={whatsappHref(s.whatsapp, 'გამარჯობა, მაინტერესებს თქვენი პროდუქცია.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="მოგვწერეთ WhatsApp-ში"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#15803d] p-3.5 text-white shadow-xl shadow-emerald-900/25 transition hover:bg-[#116932] sm:bottom-6 sm:right-6"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#15803d]/40 [animation-duration:2.4s]" aria-hidden />
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden>
        <path d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.24-1.6a12.1 12.1 0 0 0 3.8.61C22.68 28 28 22.64 28 16.03 28 9.42 22.68 3 16.04 3zm0 22.79c-1.2 0-2.39-.2-3.52-.6l-.25-.09-4.89.95.98-4.73-.16-.26a9.9 9.9 0 0 1-1.53-5.09c0-5.48 4.42-9.94 9.86-9.94 5.43 0 9.85 4.98 9.85 10.03 0 5.48-4.42 9.73-10.34 9.73zm5.41-7.43c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.57-.48-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47 0 1.45 1.06 2.86 1.21 3.06.15.2 2.09 3.18 5.06 4.46.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
      </svg>
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[160px] group-hover:pr-1 sm:inline">
        მოგვწერეთ
      </span>
    </a>
  );
}
