# Sistema de Trazabilidad para la Cadena de Suministro de Leche (TFM)
## Descripción
Este proyecto es un sistema descentralizado basado en la blockchain de **Solana** diseñado para garantizar la transparencia, seguridad alimentaria y trazabilidad integral en la industria láctea. Utilizando contratos inteligentes (programas Anchor), el sistema registra cada etapa del ciclo de vida de la leche, desde su recolección en la granja hasta su entrega al consumidor final.

La solución permite monitorizar en tiempo real la cadena de frío, gestionar certificados de calidad inmutables y facilitar la transferencia de custodia entre múltiples actores, asegurando que el consumidor final reciba un producto verificado y seguro.

## Problema que Resuelve
Aborda la falta de transparencia y los riesgos de seguridad alimentaria en el sector lácteo. Los sistemas tradicionales suelen tener "puntos ciegos" donde la información puede ser alterada o perderse, especialmente en el control de temperatura durante el transporte y en la validación de pruebas de laboratorio. Esta DApp elimina la desconfianza entre actores al proporcionar una única fuente de verdad inmutable y auditable.
## Tecnologías Utilizadas
- **Blockchain:** Solana (Devnet)
- **Programa on-chain:** Rust + Anchor Framework
- **Frontend:** Next.js, React, Material UI (MUI)
- **Carteras:** Phantom Wallet Integration
- **IA/Herramientas:** Antigravity AI, Claude MCP para asistencia en desarrollo.
## Arquitectura del Sistema
[Incluir diagrama de arquitectura]
## Instalación y Configuración
### Requisitos Previos
- Node.js v18+
- Rust + Anchor CLI
- Solana CLI
- Phantom Wallet instalada

### Instalación y Ejecución
1. **Clonar el repositorio y navegar a la carpeta sc**
2. **Compilar y desplegar el programa:**
   ```bash
   cd sc
   anchor build
   anchor deploy
   ```
3. **Instalar dependencias del frontend:**
   ```bash
   cd ../web
   npm install
   ```
4. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

## Programa Solana Desplegado
- **Red:** Solana Localnet / Devnet
- **Program ID:** `6YrF8HiZeC3VSGZWHvYyfKsPyLTqdMJdnpcbnBbVijRo`


## Roles y Casos de Uso
1. **Administrador:** Aprueba la entrada de nuevos actores al sistema.
2. **DairyFarmer (Granjero):** Registra lotes iniciales de leche cruda (volumen, grasa, temperatura).
3. **Transporter (Transportista):** Registra telemetría (GPS/Temp) y gestiona la transferencia de custodia.
4. **QualityLab (Laboratorio):** Sube resultados de antibióticos y emite certificados de calidad.
5. **UhtProcessor (Procesador):** Gestiona la recepción en planta, procesado UHT y envasado.
6. **Authority (Autoridad):** Emisión y revocación de certificados sanitarios oficiales.
7. **Distributor (Distribuidor):** Confirma la entrega final del producto.
## Capturas de Pantalla
[Ver carpeta /screenshots]
## Diagramas Técnicos
[Ver documentación de diagramas](docs/diagramas.pdf)
## Video Demostración
🎥 [Ver video](https://youtu.be/hm-pz9AFmuQ)
## Innovaciones Implementadas
- **Transferencias Parciales:** Capacidad de dividir lotes originales en sub-lotes manteniendo la trazabilidad histórica.
- **Alertas On-Chain de Cadena de Frío:** Emisión automática de eventos de alerta si la temperatura supera los 4°C durante el tránsito.
- **Certificados Inmutables:** Documentación técnica y sanitaria vinculada directamente a cada lote mediante hashes almacenados en la blockchain.

## Uso de Herramientas de IA
Se utilizó la plataforma de desarrollo asistido **Antigravity AI** junto con **Claude MCP** para la generación de código del programa Anchor, el diseño de la interfaz React y la validación de la lógica de negocio de la cadena de suministro.
## Autor
- **Nombre:** Juan Carlos Gómez Mandujano
- **Email:** jcgm1288@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/juan-carlos-gomez-mandujano/
## Licencia
MIT License
