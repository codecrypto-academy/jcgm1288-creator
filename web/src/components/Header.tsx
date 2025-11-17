"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useWeb3 } from '../contexts/Web3Context'
import { AppBar, Toolbar, Typography, Button, IconButton, Drawer, List, ListItem, ListItemText, Box, useTheme, useMediaQuery, Chip } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import WidgetsIcon from '@mui/icons-material/Widgets'

export default function Header() {
  const { address, user, connect, disconnect } = useWeb3()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const navLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/tokens", label: "Tokens" },
    { href: "/transfers", label: "Transferencias" },
    { href: "/admin/users", label: "Admin" },
  ]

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
            mr: 2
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

        {isMobile ? (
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
                sx={{ width: 250 }}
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
          <Box>
            <NavLinks />
            {address ? (
              <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
                {user && user.status === 'Approved' && <Chip label={user.role} size="small" sx={{ mr: 2 }} variant="outlined" />}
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
        )}
      </Toolbar>
    </AppBar>
  )
}
