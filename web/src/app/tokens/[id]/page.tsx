"use client"
import React, { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { useAnchorProgram } from '@/hooks/useAnchorProgram'
import { useConnection } from '@solana/wallet-adapter-react'
import { Container, Card, CardContent, Typography, Box, CircularProgress, Alert, Chip, Stepper, Step, StepLabel, StepContent, Button } from '@mui/material'
import Link from 'next/link'
import FingerprintIcon from '@mui/icons-material/Fingerprint'
import { EventParser, BorshCoder } from '@coral-xyz/anchor'

export default function BatchDetailPage() {
  const { id } = useParams()
  const { program } = useAnchorProgram()
  const { connection } = useConnection()
  
  const [batch, setBatch] = useState<any | null>(null)
  const [timeline, setTimeline] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBatchAndTimeline = useCallback(async () => {
    if (!program || !id) return

    setLoading(true)
    setError(null)
    try {
      // 1. Fetch the specific MilkBatch by ID
      const allBatches = await program.account.milkBatch.all();
      const targetBatch = allBatches.find(b => b.account.id.toNumber() === Number(id));
      
      if (!targetBatch) {
        setError('No se pudo encontrar el Lote. Verifica el ID.');
        setBatch(null);
        return;
      }
      setBatch(targetBatch);

      // 2. Fetch Transaction Signatures for the PDA
      const signatures = await connection.getSignaturesForAddress(targetBatch.publicKey);
      
      // 3. Fetch Transaction Details
      const txs = await connection.getParsedTransactions(signatures.map(s => s.signature), { maxSupportedTransactionVersion: 0 });
      
      // 4. Parse Anchor Events
      const parser = new EventParser(program.programId, new BorshCoder(program.idl));
      let parsedEvents: any[] = [];
      
      for (const tx of txs) {
        if (tx && tx.meta && tx.meta.logMessages) {
          const events = parser.parseLogs(tx.meta.logMessages);
          for (let event of events) {
            parsedEvents.push({
              name: event.name,
              data: event.data,
              signature: tx.transaction.signatures[0],
              timestamp: tx.blockTime ? tx.blockTime * 1000 : Date.now()
            });
          }
        }
      }

      setTimeline(parsedEvents.sort((a,b) => a.timestamp - b.timestamp));

    } catch (err) {
      console.error("Error al obtener detalles del lote:", err)
      setError('Ocurrió un error al cargar los datos en la blockchain.')
    } finally {
      setLoading(false)
    }
  }, [id, program, connection])

  useEffect(() => {
    fetchBatchAndTimeline()
  }, [fetchBatchAndTimeline])

  const DetailItem = ({ label, value }: { label: string, value: React.ReactNode }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <Typography sx={{ ml: 1.5, minWidth: 120, fontWeight: 'bold' }}>{label}:</Typography>
      <Typography sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{value}</Typography>
    </Box>
  );

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Explorando la Blockchain...</Typography>
      </Container>
    )
  }

  if (error || !batch) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Lote no encontrado'}</Alert>
        <Button component={Link} href="/dashboard" sx={{mt: 2}}>Volver al Dashboard</Button>
      </Container>
    )
  }

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Trazabilidad del Lote Lácteo: #{batch.account.id.toString()}
        </Typography>
        <Chip icon={<FingerprintIcon />} label={`PDA: ${batch.publicKey.toBase58().slice(0, 8)}...`} color="primary" variant="outlined" />
      </Box>
      
      <Card sx={{mb: 4}}>
        <CardContent>
          <Typography variant="h6" sx={{mb: 2, color: 'primary.main'}}>Información del Lote</Typography>
          <DetailItem label="Productor Orig." value={batch.account.farmer.toBase58()} />
          <DetailItem label="Custodio Actual" value={batch.account.currentOwner.toBase58()} />
          <DetailItem label="Volumen (Litros)" value={batch.account.volumeLiters.toString() + ' L'} />
          <DetailItem label="Grasa Láctea" value={batch.account.fatPercentage.toString() + '%'} />
          <DetailItem label="Temper. Origen" value={batch.account.creationTempCelsius.toString() + ' °C'} />
          <DetailItem label="Certificados" value={batch.account.certificateCount.toString() + ' vinculados'} />
        </CardContent>
      </Card>

      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>
        Historial Inmutable (Anchor Events)
      </Typography>

      {timeline.length === 0 ? (
        <Alert severity="warning">No se detectaron eventos inmutables para este PDA.</Alert>
      ) : (
        <Stepper orientation="vertical">
          {timeline.map((event, index) => (
            <Step key={index} active={true}>
              <StepLabel>
                <Typography variant="subtitle1" fontWeight="bold">
                  {event.name === 'BatchStatusChanged' ? 'Estado Actualizado' : event.name === 'ColdChainAlert' ? '¡Alerta de Cadena de Frío!' : event.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(event.timestamp).toLocaleString()}
                </Typography>
              </StepLabel>
              <StepContent>
                <Typography variant="body2" color="text.secondary" sx={{mb: 1}}>
                  Transacción: <a href={`https://explorer.solana.com/tx/${event.signature}?cluster=custom&customUrl=http%3A%2F%2Flocalhost%3A8899`} target="_blank" rel="noreferrer">{event.signature.slice(0, 16)}...</a>
                </Typography>
                
                {event.name === 'BatchStatusChanged' && (
                  <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1 }}>
                    <Typography variant="body2">Custodio Registrado: <b>{event.data.newOwner.toBase58()}</b></Typography>
                  </Box>
                )}
                
                {event.name === 'ColdChainAlert' && (
                  <Box sx={{ bgcolor: 'error.main', color: 'white', p: 2, borderRadius: 1 }}>
                    <Typography variant="body2">
                      ¡La temperatura excedió los límites! Temperatura Registrada: <b>{event.data.recordedTempCelsius}°C</b> 
                      (Violador: {event.data.violator.toBase58()})
                    </Typography>
                  </Box>
                )}
              </StepContent>
            </Step>
          ))}
        </Stepper>
      )}
    </Container>
  )
}
