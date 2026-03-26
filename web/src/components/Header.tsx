"use client"
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useActor } from '../contexts/ActorContext'
import { ThemeModeContext } from './ThemeRegistry'
import { AppBar, Toolbar, Typography, Button, IconButton, Drawer, List, Box, Chip } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import WidgetsIcon from '@mui/icons-material/Widgets'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import Brightness7Icon from '@mui/icons-material/Brightness7'

export default function Header() {
  const { address, user, isAdmin, connect, disconnect } = useActor()
  const [isMenuOpen, setIsMenuOpen] = React.useState(false)
  const pathname = usePathname()
  const { toggleColorMode, mode } = React.useContext(ThemeModeContext)

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", adminOnly: false, userOnly: true },
    { href: "/tokens", label: "Mis Tokens", adminOnly: false, userOnly: true },
    { href: "/transfers", label: "Mis Transferencias", adminOnly: false, userOnly: true },
    { href: "/admin/users", label: "Panel Admin", adminOnly: true, userOnly: false },
  ].filter(link => {
    if (isAdmin) {
      // Si es admin, solo mostrar links que no son exclusivos de usuario
      return !link.userOnly;
    } else {
      // Si no es admin, solo mostrar links que no son exclusivos de admin
      return !link.adminOnly;
    }
  });


  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {address && (isAdmin || (user && user.status === 'Approved')) && navLinks.map((link) => (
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

        <IconButton sx={{ ml: 1, mr: 1 }} onClick={toggleColorMode} color="inherit" title="Cambiar Tema">
          {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>

        {/* --- Menú de Escritorio (visible en 'md' y superior) --- */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
          <NavLinks />
          {address ? (
            <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
              {(isAdmin || (user && user.status === 'Approved')) && (
                <Chip
                  label={isAdmin ? 'Admin' : user?.role}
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