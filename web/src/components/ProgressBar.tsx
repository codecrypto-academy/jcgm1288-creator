"use client"
import { useEffect } from 'react';
import NProgress from 'nprogress';

export default function ProgressBar() {
  useEffect(() => {
    // Lógica de prueba: Inicia la barra de progreso al cargar el componente
    // y la detiene después de 2 segundos.
    NProgress.start();

    const timer = setTimeout(() => {
      NProgress.done();
    }, 2000);

    // Limpieza al desmontar el componente
    return () => {
      clearTimeout(timer);
      NProgress.done();
    };
  }, []); // El array vacío asegura que esto solo se ejecute una vez al montar.

  return null;
}
