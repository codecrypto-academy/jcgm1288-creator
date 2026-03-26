"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Snackbar, Alert, AlertColor } from '@mui/material';

type Notification = {
    message: string;
    severity: AlertColor;
};

type NotificationContextType = {
    showError: (message: string) => void;
    showSuccess: (message: string) => void;
    showInfo: (message: string) => void;
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const [notification, setNotification] = useState<Notification | null>(null);
    const [open, setOpen] = useState(false);

    const show = useCallback((message: string, severity: AlertColor) => {
        setNotification({ message, severity });
        setOpen(true);
    }, []);

    const showError   = useCallback((msg: string) => show(msg, 'error'),   [show]);
    const showSuccess = useCallback((msg: string) => show(msg, 'success'), [show]);
    const showInfo    = useCallback((msg: string) => show(msg, 'info'),    [show]);

    const handleClose = (_: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') return;
        setOpen(false);
    };

    return (
        <NotificationContext.Provider value={{ showError, showSuccess, showInfo }}>
            {children}

            <Snackbar
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleClose}
                    severity={notification?.severity ?? 'info'}
                    variant="filled"
                    sx={{ width: '100%', maxWidth: 480, fontSize: '0.875rem' }}
                >
                    {notification?.message}
                </Alert>
            </Snackbar>
        </NotificationContext.Provider>
    );
}

export function useNotification() {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
    return ctx;
}
