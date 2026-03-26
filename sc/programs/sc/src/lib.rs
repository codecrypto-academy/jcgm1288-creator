use anchor_lang::prelude::*;

declare_id!("6YrF8HiZeC3VSGZWHvYyfKsPyLTqdMJdnpcbnBbVijRo");

#[program]
pub mod sc {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let config = &mut ctx.accounts.program_config;
        config.authority = ctx.accounts.authority.key();
        config.next_batch_id = 1;
        config.next_certificate_id = 1;
        config.bump = ctx.bumps.program_config;
        Ok(())
    }

    pub fn register_actor(
        ctx: Context<RegisterActor>,
        name: String,
        role: ActorRole,
    ) -> Result<()> {
        let actor = &mut ctx.accounts.actor_account;
        actor.wallet = ctx.accounts.wallet.key();
        actor.name = name;
        actor.role = role;
        actor.is_active = false; // El usuario nace pendiente de ser aprobado
        actor.bump = ctx.bumps.actor_account;
        Ok(())
    }

    // 1.5. approve_actor: El administrador autoriza a un nuevo actor
    pub fn approve_actor(ctx: Context<ApproveActor>) -> Result<()> {
        let actor = &mut ctx.accounts.actor_account;
        actor.is_active = true;
        Ok(())
    }

    // 2. create_milk_batch: Crea el lote inicial con los litros y temperatura de origen
    pub fn create_milk_batch(
        ctx: Context<CreateMilkBatch>,
        farm_name: String,
        volume_liters: u64,
        fat_percentage: u8,
        creation_temp_celsius: i8,
    ) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::DairyFarmer,
            LecheraError::Unauthorized
        );

        let config = &mut ctx.accounts.program_config;
        let batch_id = config.next_batch_id;

        let batch = &mut ctx.accounts.milk_batch;
        batch.id = batch_id;
        batch.farmer = ctx.accounts.wallet.key();
        batch.current_owner = ctx.accounts.wallet.key();
        batch.farm_name = farm_name;
        batch.volume_liters = volume_liters;
        batch.fat_percentage = fat_percentage;
        batch.creation_temp_celsius = creation_temp_celsius;
        batch.date_created = Clock::get()?.unix_timestamp;
        batch.status = BatchStatus::RawMilkStored;
        batch.event_count = 0;
        batch.bump = ctx.bumps.milk_batch;

        // Auto-incrementamos el ID global de lotes
        config.next_batch_id = config.next_batch_id.checked_add(1).unwrap();

        Ok(())
    }

    // 3. transfer_custody: Pasa la propiedad temporal del lote
    pub fn transfer_custody(ctx: Context<TransferCustody>, new_owner: Pubkey) -> Result<()> {
        let batch = &mut ctx.accounts.milk_batch;
        require!(
            batch.current_owner == ctx.accounts.wallet.key(),
            LecheraError::NotCurrentOwner
        );

        batch.current_owner = new_owner;
        batch.status = BatchStatus::InTransit;

        emit!(BatchStatusChanged {
            batch_id: batch.id,
            new_status: batch.status.clone(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    // 3.5. transfer_partial_custody: Transfiere una cantidad parcial de litros a un nuevo dueño, creando un sub-lote
    pub fn transfer_partial_custody(
        ctx: Context<TransferPartialCustody>,
        new_owner: Pubkey,
        volume_to_transfer: u64,
    ) -> Result<()> {
        let original_batch = &mut ctx.accounts.milk_batch;
        let config = &mut ctx.accounts.program_config;

        require!(
            original_batch.current_owner == ctx.accounts.wallet.key(),
            LecheraError::NotCurrentOwner
        );
        require!(
            volume_to_transfer > 0 && volume_to_transfer < original_batch.volume_liters,
            LecheraError::InvalidVolume
        );

        // Restar el volumen del lote original
        original_batch.volume_liters = original_batch.volume_liters.checked_sub(volume_to_transfer).unwrap();

        // Crear el nuevo lote para el destinatario
        let new_batch = &mut ctx.accounts.new_milk_batch;
        new_batch.id = config.next_batch_id;
        new_batch.farmer = original_batch.farmer; // El origen sigue siendo el mismo granjero
        new_batch.current_owner = new_owner;
        new_batch.farm_name = original_batch.farm_name.clone();
        new_batch.volume_liters = volume_to_transfer;
        new_batch.fat_percentage = original_batch.fat_percentage;
        new_batch.creation_temp_celsius = original_batch.creation_temp_celsius;
        new_batch.date_created = Clock::get()?.unix_timestamp;
        new_batch.status = BatchStatus::InTransit; // Al transferirse, pasa a InTransit
        new_batch.event_count = 0;
        new_batch.certificate_count = 0;
        new_batch.bump = ctx.bumps.new_milk_batch;

        config.next_batch_id = config.next_batch_id.checked_add(1).unwrap();

        emit!(BatchStatusChanged {
            batch_id: new_batch.id,
            new_status: new_batch.status.clone(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }


    // 4. record_telemetry: Registra temperatura y GPS durante el trayecto
    pub fn record_telemetry(
        ctx: Context<RecordTelemetry>,
        gps_location: String,
        temperature_celsius: i8,
    ) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::Transporter,
            LecheraError::Unauthorized
        );

        let batch = &mut ctx.accounts.milk_batch;
        require!(
            batch.status == BatchStatus::InTransit,
            LecheraError::InvalidState
        );

        let event = &mut ctx.accounts.telemetry_event;
        event.batch_id = batch.id;
        event.actor = ctx.accounts.wallet.key();
        event.gps_location = gps_location.clone();
        event.temperature_celsius = temperature_celsius;
        event.timestamp = Clock::get()?.unix_timestamp;

        let is_alert = temperature_celsius > 4;
        event.is_alert = is_alert;

        if is_alert {
            emit!(ColdChainAlert {
                batch_id: batch.id,
                recorded_temp: temperature_celsius,
                location: gps_location,
                timestamp: event.timestamp,
                message: "¡Peligro! Temperatura superó los 4°C".to_string(),
            });
        }

        batch.event_count = batch.event_count.checked_add(1).unwrap();
        Ok(())
    }

    // 5. receive_at_plant: Cambia el estado a PlantReceived
    pub fn receive_at_plant(ctx: Context<ReceiveAtPlant>) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::UhtProcessor,
            LecheraError::Unauthorized
        );

        let batch = &mut ctx.accounts.milk_batch;
        require!(
            batch.current_owner == ctx.accounts.wallet.key(),
            LecheraError::NotCurrentOwner
        );

        batch.status = BatchStatus::PlantReceived;

        emit!(BatchStatusChanged {
            batch_id: batch.id,
            new_status: batch.status.clone(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    // 6. upload_lab_results: Sube el hash a IPFS del test de antibióticos
    pub fn upload_lab_results(
        ctx: Context<UploadLabResults>,
        _ipfs_hash: String,
        passed: bool,
    ) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::QualityLab,
            LecheraError::Unauthorized
        );

        let batch = &mut ctx.accounts.milk_batch;
        require!(
            batch.status == BatchStatus::PlantReceived,
            LecheraError::InvalidState
        );

        if passed {
            batch.status = BatchStatus::LabTested;
        } else {
            batch.status = BatchStatus::Rejected;
            emit!(BatchRejected {
                batch_id: batch.id,
                reason: "Positivo en inhibidores/antibióticos".to_string(),
                lab_pubkey: ctx.accounts.wallet.key(),
            });
        }
        Ok(())
    }

    // 7. process_uht_and_package: Cambia el estado a Packaged
    pub fn process_uht_and_package(ctx: Context<ProcessUht>) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::UhtProcessor,
            LecheraError::Unauthorized
        );

        let batch = &mut ctx.accounts.milk_batch;
        require!(
            batch.status == BatchStatus::LabTested,
            LecheraError::InvalidState
        );

        batch.status = BatchStatus::Packaged;

        emit!(BatchStatusChanged {
            batch_id: batch.id,
            new_status: batch.status.clone(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
    // 8. issue_certificate: Emisión de Certificado On-Chain
    pub fn issue_certificate(
        ctx: Context<IssueCertificate>,
        cert_type: String, // ej. "Sanitario", "Calidad"
        ipfs_hash: String,
        expiry_date: i64,
    ) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::QualityLab
                || ctx.accounts.actor_account.role == ActorRole::Authority,
            LecheraError::Unauthorized
        );

        let config = &mut ctx.accounts.program_config;
        let cert_id = config.next_certificate_id;

        let certificate = &mut ctx.accounts.certificate;
        certificate.id = cert_id;
        certificate.batch_id = ctx.accounts.milk_batch.id;
        certificate.certificate_type = cert_type.clone();
        certificate.issuer = ctx.accounts.wallet.key();
        certificate.document_hash = ipfs_hash;
        certificate.issued_date = Clock::get()?.unix_timestamp;
        certificate.expiry_date = expiry_date;
        certificate.status = CertificateStatus::Valid;
        certificate.bump = ctx.bumps.certificate;

        config.next_certificate_id = config.next_certificate_id.checked_add(1).unwrap();

        let batch = &mut ctx.accounts.milk_batch;
        batch.certificate_count = batch.certificate_count.checked_add(1).unwrap();

        emit!(CertificateIssued {
            certificate_id: cert_id,
            batch_id: batch.id,
            certificate_type: cert_type,
            issuer: ctx.accounts.wallet.key(),
            timestamp: certificate.issued_date,
        });

        Ok(())
    }

    // 9. revoke_certificate: Revoca un certificado emitido
    pub fn revoke_certificate(ctx: Context<RevokeCertificate>, reason: String) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::QualityLab
                || ctx.accounts.actor_account.role == ActorRole::Authority,
            LecheraError::Unauthorized
        );

        let certificate = &mut ctx.accounts.certificate;
        require!(
            certificate.status == CertificateStatus::Valid,
            LecheraError::InvalidState
        );

        certificate.status = CertificateStatus::Revoked;

        emit!(CertificateRevoked {
            certificate_id: certificate.id,
            batch_id: certificate.batch_id,
            reason,
            revoker: ctx.accounts.wallet.key(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    // 10. distribute_batch: El distribuidor confirma la entrega del lote envasado
    pub fn distribute_batch(ctx: Context<DistributeBatch>) -> Result<()> {
        require!(
            ctx.accounts.actor_account.role == ActorRole::Distributor,
            LecheraError::Unauthorized
        );

        let batch = &mut ctx.accounts.milk_batch;
        require!(
            batch.status == BatchStatus::InTransit,
            LecheraError::InvalidState
        );
        require!(
            batch.current_owner == ctx.accounts.wallet.key(),
            LecheraError::NotCurrentOwner
        );

        batch.status = BatchStatus::Distributed;

        emit!(BatchStatusChanged {
            batch_id: batch.id,
            new_status: batch.status.clone(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
}

// --- ESTRUCTURAS DE DATOS ---

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug, PartialEq)]
pub enum CertificateStatus {
    Valid,
    Expired,
    Revoked,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug, PartialEq)]
pub enum BatchStatus {
    RawMilkStored,
    InTransit,
    PlantReceived,
    UhtProcessed,
    LabTested,
    Packaged,
    Distributed,
    Rejected,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug, PartialEq)]
pub enum ActorRole {
    DairyFarmer,
    Transporter,
    UhtProcessor,
    QualityLab,
    Distributor,
    Authority,
}

#[account]
pub struct ProgramConfig {
    pub authority: Pubkey,
    pub next_batch_id: u64,
    pub next_certificate_id: u64,
    pub bump: u8,
}

#[account]
pub struct Actor {
    pub wallet: Pubkey,
    pub name: String,
    pub role: ActorRole,
    pub is_active: bool,
    pub bump: u8,
}

#[account]
pub struct MilkBatch {
    pub id: u64,
    pub farmer: Pubkey,
    pub current_owner: Pubkey,
    pub farm_name: String,
    pub volume_liters: u64,
    pub fat_percentage: u8,
    pub creation_temp_celsius: i8,
    pub date_created: i64,
    pub status: BatchStatus,
    pub event_count: u32,
    pub certificate_count: u32,
    pub bump: u8,
}

#[account]
pub struct Certificate {
    pub id: u64,
    pub batch_id: u64,
    pub certificate_type: String,
    pub issuer: Pubkey,
    pub document_hash: String,
    pub issued_date: i64,
    pub expiry_date: i64,
    pub status: CertificateStatus,
    pub bump: u8,
}

#[account]
pub struct TelemetryEvent {
    pub batch_id: u64,
    pub actor: Pubkey,
    pub gps_location: String,
    pub temperature_celsius: i8,
    pub timestamp: i64,
    pub is_alert: bool,
}

// --- EVENTOS ---

#[event]
pub struct ColdChainAlert {
    pub batch_id: u64,
    pub recorded_temp: i8,
    pub location: String,
    pub timestamp: i64,
    pub message: String,
}

#[event]
pub struct BatchRejected {
    pub batch_id: u64,
    pub reason: String,
    pub lab_pubkey: Pubkey,
}

#[event]
pub struct CertificateIssued {
    pub certificate_id: u64,
    pub batch_id: u64,
    pub certificate_type: String,
    pub issuer: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct CertificateRevoked {
    pub certificate_id: u64,
    pub batch_id: u64,
    pub reason: String,
    pub revoker: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct BatchStatusChanged {
    pub batch_id: u64,
    pub new_status: BatchStatus,
    pub timestamp: i64,
}

// --- CONTEXTOS DE INSTRUCCIONES ---

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init, 
        payer = authority, 
        space = 8 + 32 + 8 + 8 + 1,
        seeds = [b"config"], 
        bump
    )]
    pub program_config: Account<'info, ProgramConfig>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RegisterActor<'info> {
    #[account(
        init, 
        payer = wallet, 
        space = 8 + 32 + 64 + 1 + 1 + 1, // Tamaño aproximado con is_active
        seeds = [b"actor", wallet.key().as_ref()], 
        bump
    )]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ApproveActor<'info> {
    #[account(
        mut,
        seeds = [b"config"],
        bump = program_config.bump,
        has_one = authority @ LecheraError::UnauthorizedAdmin
    )]
    pub program_config: Account<'info, ProgramConfig>,

    #[account(mut)]
    pub actor_account: Account<'info, Actor>,

    #[account(mut)]
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct CreateMilkBatch<'info> {
    #[account(
        mut,
        seeds = [b"config"],
        bump = program_config.bump
    )]
    pub program_config: Account<'info, ProgramConfig>,

    #[account(
        init,
        payer = wallet,
        space = 8 + 8 + 32 + 32 + 64 + 8 + 1 + 1 + 8 + 1 + 4 + 4 + 1,
        seeds = [b"milk_batch", wallet.key().as_ref(), &program_config.next_batch_id.to_le_bytes()],
        bump
    )]
    pub milk_batch: Account<'info, MilkBatch>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct TransferCustody<'info> {
    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
}

#[derive(Accounts)]
pub struct TransferPartialCustody<'info> {
    #[account(
        mut,
        seeds = [b"config"],
        bump = program_config.bump
    )]
    pub program_config: Account<'info, ProgramConfig>,

    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,

    #[account(
        init,
        payer = wallet,
        space = 8 + 8 + 32 + 32 + 64 + 8 + 1 + 1 + 8 + 1 + 4 + 4 + 1,
        seeds = [b"milk_batch", wallet.key().as_ref(), &program_config.next_batch_id.to_le_bytes()],
        bump
    )]
    pub new_milk_batch: Account<'info, MilkBatch>,

    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,

    #[account(mut)]
    pub wallet: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RecordTelemetry<'info> {
    #[account(
        init,
        payer = wallet,
        space = 8 + 8 + 32 + 64 + 1 + 8 + 1,
        seeds = [
            b"telemetry".as_ref(), 
            milk_batch.id.to_le_bytes().as_ref(), 
            milk_batch.event_count.to_le_bytes().as_ref()
        ],
        bump
    )]
    pub telemetry_event: Account<'info, TelemetryEvent>,

    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,

    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,

    #[account(mut)]
    pub wallet: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ReceiveAtPlant<'info> {
    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
}

#[derive(Accounts)]
pub struct RevokeCertificate<'info> {
    #[account(mut)]
    pub certificate: Account<'info, Certificate>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
}

#[derive(Accounts)]
pub struct DistributeBatch<'info> {
    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
}

#[derive(Accounts)]
pub struct UploadLabResults<'info> {
    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
}

#[derive(Accounts)]
pub struct ProcessUht<'info> {
    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,
    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,
    #[account(mut)]
    pub wallet: Signer<'info>,
}

#[derive(Accounts)]
pub struct IssueCertificate<'info> {
    #[account(
        mut,
        seeds = [b"config"],
        bump = program_config.bump
    )]
    pub program_config: Account<'info, ProgramConfig>,

    #[account(mut)]
    pub milk_batch: Account<'info, MilkBatch>,

    #[account(
        init,
        payer = wallet,
        space = 8 + 8 + 8 + 32 + 32 + 64 + 8 + 8 + 1 + 1,
        seeds = [b"certificate", milk_batch.id.to_le_bytes().as_ref(), &program_config.next_certificate_id.to_le_bytes()],
        bump
    )]
    pub certificate: Account<'info, Certificate>,

    #[account(seeds = [b"actor", wallet.key().as_ref()], bump = actor_account.bump, constraint = actor_account.is_active @ LecheraError::NotActive)]
    pub actor_account: Account<'info, Actor>,

    #[account(mut)]
    pub wallet: Signer<'info>,

    pub system_program: Program<'info, System>,
}

// --- ERRORES ---
#[error_code]
pub enum LecheraError {
    #[msg("El actor no tiene el rol autorizado para esta acción.")]
    Unauthorized,
    #[msg("No eres el custodio actual del lote.")]
    NotCurrentOwner,
    #[msg("El lote no se encuentra en el estado requerido.")]
    InvalidState,
    #[msg("Solo la cuenta master puede aprobar usuarios.")]
    UnauthorizedAdmin,
    #[msg("El usuario no ha sido aprobado o esta desactivado.")]
    NotActive,
    #[msg("El volumen a transferir debe ser mayor a 0 y menor al volumen total del lote.")]
    InvalidVolume,
}

