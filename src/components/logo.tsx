import type { SVGProps } from 'react';

export default function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path
        d="M15.295 8.20501C14.535 7.44501 13.595 7.00501 12.395 7.00501C10.195 7.00501 8.39501 8.80501 8.39501 11.005C8.39501 13.205 10.195 15.005 12.395 15.005C13.595 15.005 14.535 14.565 15.295 13.805L14.235 12.745C13.735 13.245 13.105 13.505 12.395 13.505C11.015 13.505 9.89501 12.385 9.89501 11.005C9.89501 9.62501 11.015 8.50501 12.395 8.50501C13.105 8.50501 13.735 8.76501 14.235 9.26501L15.295 8.20501Z"
        fill="hsl(var(--primary-foreground))"
      />
    </svg>
  );
}
