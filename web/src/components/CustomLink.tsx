"use client"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NProgress from 'nprogress';
import React from 'react';

interface CustomLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

const CustomLink: React.FC<CustomLinkProps> = ({ href, children, ...props }) => {
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Si la ruta es la misma, no hacemos nada para evitar recargas innecesarias.
    if (pathname === href) {
      e.preventDefault();
      return;
    }
    NProgress.start();
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
};

export default CustomLink;
