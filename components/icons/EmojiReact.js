// components/icons/EmojiReact.tsx

const EmojiReact = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Face circle */}
    <circle cx="12" cy="12" r="10" fill="#EEEEEF" />

    {/* Eyes */}
    <circle cx="8" cy="10" r="1.5" fill="#3E4347" />
    <circle cx="16" cy="10" r="1.5" fill="#3E4347" />

    {/* Smile */}
    <path
      d="M8 15c1 1 3 1 4 1s3 0 4-1"
      stroke="#3E4347"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default EmojiReact;
