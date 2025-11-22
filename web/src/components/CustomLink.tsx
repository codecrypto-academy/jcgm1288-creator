"use client"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NProgress from 'nprogress';
import React from 'react';

interface CustomLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

const CustomLink = React.forwardRef<HTMLAnchorElement, CustomLinkProps>(({ href, children, ...props }, ref) => {
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === href) {
      e.preventDefault();
      return;
    }
    NProgress.start();
  };

  return (
    <Link href={href} onClick={handleClick} {...props} ref={ref}>
      {children}
    </Link>
  );
});

CustomLink.displayName = 'CustomLink';

export default CustomLink;
