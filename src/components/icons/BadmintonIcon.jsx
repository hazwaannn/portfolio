// Ikon shuttlecock badminton, digambar manual supaya gaya stroke-nya
// konsisten dengan ikon Lucide di sekitarnya.
export default function BadmintonIcon({ size = 24, strokeWidth = 2, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 5.5 12 16.5l5.5-11" />
      <path d="M5.4 6.7C6.7 4.8 9.1 3.5 12 3.5s5.3 1.3 6.6 3.2" />
      <path d="M8 5.2 10.6 3.2M16 5.2 13.4 3.2M12 4v2.6" />
      <path d="M12 16.5V18" />
      <circle cx="12" cy="19" r="2.2" />
    </svg>
  )
}
