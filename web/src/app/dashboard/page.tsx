"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { PublicKey } from '@solana/web3.js'
import { useActor } from '../../contexts/ActorContext'
import { useRoleGuard } from '../../hooks/useRoleGuard'
import { useAnchorProgram } from '../../hooks/useAnchorProgram'
import { Button, Typography, Container, Box, Grid, CircularProgress, Card, CardContent } from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import AssignmentIcon from '@mui/icons-material/Assignment'
import OpacityIcon from '@mui/icons-material/Opacity'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import VerifiedIcon from '@mui/icons-material/Verified'
import ScienceIcon from '@mui/icons-material/Science'

// Componente Stat Box
const StatBox = ({ icon, label, value, loading = false }: { icon: React.ReactNode; label: string; value: string | number; loading?: boolean }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <Box sx={{ fontSize: 40, color: 'primary.main', mb: 1 }}>
        {icon}
      </Box>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>
        {label}
      </Typography>
      {loading ? (
        <CircularProgress size={24} />
      ) : (
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          {value}
        </Typography>
      )}
    </CardContent>
  </Card>
);

export default function DashboardPage() {
  useRoleGuard(['DairyFarmer', 'Transporter', 'UhtProcessor', 'QualityLab', 'Distributor', 'Authority'])
  const { address, user } = useActor()
  const { program } = useAnchorProgram()

  const [batches, setBatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [totalLiters, setTotalLiters] = useState(0)
  const [inTransitCount, setInTransitCount] = useState(0)
  const [globalStats, setGlobalStats] = useState({ batches: 0, certs: 0 })

  // Cargar Milk Batches
  useEffect(() => {
    const fetchBatches = async () => {
      if (!program || !address) {
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        // --- AQUÍ LEEMOS TU "ESTADO GLOBAL" ---
        const [configPda] = PublicKey.findProgramAddressSync(
          [Buffer.from("config")],
          program.programId
        );
        const configData = await program.account.programConfig.fetchNullable(configPda);
        if (configData) {
          setGlobalStats({
            batches: configData.nextBatchId.toNumber() - 1,
            certs: configData.nextCertificateId.toNumber() - 1
          });
        }
        // --------------------------------------

        const allBatches = await program.account.milkBatch.all();
        // Filtramos aquellos donde el usuario sea el creador (farmer) o el custodio actual
        const myBatches = allBatches.filter(
          (b) => b.account.currentOwner.toBase58() === address || b.account.farmer.toBase58() === address
        );
        
        setBatches(myBatches);
        
        let liters = 0;
        let transit = 0;

        myBatches.forEach(b => {
            liters += b.account.volumeLiters.toNumber();
            if(b.account.status.inTransit) transit += 1;
        });

        setTotalLiters(liters);
        setInTransitCount(transit);

      } catch (error) {
        console.error("Error al obtener los batches de leche:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBatches()
  }, [program, address])

  const renderRoleSpecificActions = () => {
    if(!user) return null;

    if (user.role === 'DairyFarmer') {
        return (
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Button component={Link} href="/tokens" fullWidth variant="contained" size="large" sx={{ height: '100%', fontSize: '1rem' }} startIcon={<AddCircleOutlineIcon />}>
                    Crear Nuevo Lote
                </Button>
            </Grid>
        );
    }

    if (user.role === 'QualityLab' || user.role === 'Authority') {
        return (
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Button component={Link} href="/laboratorio" fullWidth variant="contained" size="large" sx={{ height: '100%', fontSize: '1rem' }} startIcon={<ScienceIcon />}>
                    Emitir Certificados
                </Button>
            </Grid>
        );
    }

    return (
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Button component={Link} href="/transfers" fullWidth variant="contained" size="large" sx={{ height: '100%', fontSize: '1rem' }} startIcon={<VerifiedIcon />}>
                Gestionar Traspasos
            </Button>
        </Grid>
    );
  }

  const getStatusString = (statusObj: any) => {
    if (statusObj.rawMilkStored) return "Almacenado (Crudo)";
    if (statusObj.inTransit) return "En Tránsito";
    if (statusObj.plantReceived) return "En Planta";
    if (statusObj.uhtProcessed) return "Procesado UHT";
    if (statusObj.labTested) return "Test de Laboratorio";
    if (statusObj.packaged) return "Empaquetado";
    if (statusObj.distributed) return "Distribuido";
    if (statusObj.rejected) return "Rechazado";
    return "Desconocido";
  }

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
          Dashboard Operativo
        </Typography>
        <Typography color="text.secondary">
          Resumen de los lotes de leche en la cadena de suministro ({user?.role}).
        </Typography>
      </Box>

      {/* Stat Boxes */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatBox icon={<AssignmentIcon />} label="Mis Lotes Activos" value={batches.length} loading={loading} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatBox icon={<OpacityIcon />} label="Volumen Total (Litros)" value={totalLiters} loading={loading} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatBox icon={<LocalShippingIcon />} label="Lotes en Tránsito" value={inTransitCount} loading={loading} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatBox icon={<AssignmentIcon />} label="Total Lotes Globales" value={globalStats.batches} loading={loading} />
        </Grid>
      </Grid>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {renderRoleSpecificActions()}
      </Grid>

      {/* Batches Grid */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
          Listado de Lotes de Leche
        </Typography>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : batches.length > 0 ? (
          <Grid container spacing={3}>
            {batches.map((batch: any) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={batch.publicKey.toBase58()}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography gutterBottom variant="h5" component="h2" sx={{ fontWeight: 'bold', color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                      <OpacityIcon /> Lote #{batch.account.id.toString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      Granja: {batch.account.farmName}
                    </Typography>
                    <Grid container spacing={1} sx={{ mb: 2 }}>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary" display="block">Volumen</Typography>
                        <Typography variant="body2" fontWeight="medium">{batch.account.volumeLiters.toString()} L</Typography>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary" display="block">Grasa</Typography>
                        <Typography variant="body2" fontWeight="medium">{batch.account.fatPercentage}%</Typography>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary" display="block">Progreso</Typography>
                        <Typography variant="body2" fontWeight="medium" color={batch.account.status.rejected ? 'error' : 'success.main'}>
                          {getStatusString(batch.account.status)}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary" display="block">Certificados</Typography>
                        <Typography variant="body2" fontWeight="medium">{batch.account.certificateCount}</Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box sx={{ textAlign: 'center', py: 6, border: '2px dashed', borderColor: 'grey.300', borderRadius: 2 }}>
            <Typography variant="h6">No hay lotes asociados a tu cuenta</Typography>
            <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
              Esperando actividad en la cadena de suministro.
            </Typography>
          </Box>
        )}
      </Box>
    </Container>
  )
}
