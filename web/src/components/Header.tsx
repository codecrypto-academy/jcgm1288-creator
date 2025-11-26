"use client"
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useWeb3 } from '../contexts/Web3Context'
import { AppBar, Toolbar, Typography, Button, IconButton, Drawer, List, Box, Chip } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import WidgetsIcon from '@mui/icons-material/Widgets'

export default function Header() {
  const { address, user, isAdmin, connect, disconnect } = useWeb3()
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)
  const pathname = usePathname()

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", admin: false },
    { href: "/tokens", label: "Tokens", admin: false },
    { href: "/transfers", label: "Transferencias", admin: false },
    { href: "/profile", label: "Perfil", admin: false },
    { href: "/admin/users", label: "Admin", admin: true },
  ].filter(link => !link.admin || isAdmin)


  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {address && navLinks.map((link) => (
        <Button
          key={link.href}
          component={Link}
          href={link.href}
          onClick={onClick}
          sx={{
            color: pathname.startsWith(link.href) ? 'primary.main' : 'inherit',
            fontWeight: pathname.startsWith(link.href) ? 'bold' : 'normal',
            mr: { md: 2 },
            width: { xs: '100%', md: 'auto' },
            justifyContent: { xs: 'flex-start', md: 'center' }
          }}
        >
          {link.label}
        </Button>
      ))}
    </>
  );

  return (
    <AppBar position="sticky" color="default" sx={{ bgcolor: 'background.paper', backdropFilter: 'blur(10px)', boxShadow: 'none', borderBottom: 1, borderColor: 'divider' }}>
      <Toolbar>
        <WidgetsIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6" component={Link} href="/" sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit', fontWeight: 'bold' }}>
          SupplyChain
        </Typography>

        {/* --- Menú de Escritorio (visible en 'md' y superior) --- */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
          <NavLinks />
          {address ? (
            <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
              {user && user.status === 'Approved' && (
                <Chip
                  label={isAdmin ? 'Admin' : user.roleName}
                  size="small"
                  sx={{ mr: 2 }}
                  variant="outlined"
                  color={isAdmin ? 'error' : 'primary'}
                />
              )}
              <Typography variant="body2" sx={{ mr: 2 }}>
                {address.substring(0, 6)}...{address.substring(address.length - 4)}
              </Typography>
              <Button onClick={disconnect} variant="outlined">
                Desconectar
              </Button>
            </Box>
          ) : (
            <Button onClick={connect} variant="contained">
              Conectar Wallet
            </Button>
          )}
        </Box>

        {/* --- Menú de Móvil (visible en 'xs' y 'sm') --- */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center' }}>
          {address ? (
            <>
              <IconButton
                edge="end"
                color="inherit"
                aria-label="menu"
                onClick={() => setIsMenuOpen(true)}
              >
                <MenuIcon />
              </IconButton>
              <Drawer
                anchor="right"
                open={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
              >
                <Box
                  sx={{ width: 250, p: 2 }}
                  role="presentation"
                  onClick={() => setIsMenuOpen(false)}
                  onKeyDown={() => setIsMenuOpen(false)}
                >
                  <List>
                    <NavLinks onClick={() => setIsMenuOpen(false)} />
                  </List>
                </Box>
              </Drawer>
            </>
          ) : (
            <Button onClick={connect} variant="contained">
              Conectar Wallet
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  )
}