# Retrospectiva del Desarrollo con IA

Este documento detalla la experiencia y las lecciones aprendidas al utilizar asistentes de Inteligencia Artificial durante el desarrollo del proyecto Supply Chain Tracker.

## IAs Utilizadas

- **Principal (90%):** Gemini 2.5 Pro (a través de API en VS Code)
- **Secundarias (10%):** GitHub Copilot, Claude, ChatGPT y otros modelos para consultas puntuales.

## Tiempo de Desarrollo Estimado

- **Smart Contracts (Solidity):** 2 días
- **Frontend (Next.js/TypeScript):** 6 días

## Observaciones y Errores Habituales

### 1. Visión de Túnel (Efecto "Tunnel Vision")
El principal desafío encontrado fue la "visión de túnel". Al interactuar con Gemini 2.5 Pro mediante una integración basada en API en lugar de una solución nativa como podría ser GitHub Copilot Pro, el asistente a menudo perdía el contexto global del proyecto.

- **Síntoma:** El modelo se enfocaba demasiado en el archivo o fragmento de código actual, proponiendo soluciones que eran correctas a nivel local pero que rompían otras partes de la aplicación o no se alineaban con la arquitectura general.
- **Hipótesis:** Una integración nativa en el IDE, con acceso completo al árbol de archivos y al contexto del espacio de trabajo, probablemente mitigaría este problema de forma significativa.

### 2. Dificultad en la Verificación de Cambios de UI
Un obstáculo recurrente fue la incapacidad del asistente para validar visualmente los cambios propuestos en el frontend.

- **Síntoma:** El modelo podía generar o modificar componentes de React, pero no tenía forma de saber si el resultado se renderizaba correctamente en el navegador, si era visualmente agradable o si cumplía con los requisitos de diseño.
- **Impacto:** Esto requería un ciclo constante de "generar -> copiar -> pegar -> ejecutar -> verificar manualmente", lo que ralentizaba el flujo de trabajo en comparación con tareas de backend donde los resultados se pueden validar con tests unitarios.

### 3. Dependencia de la Calidad del Prompt
La efectividad del asistente era directamente proporcional a la calidad y el contexto proporcionado en el *prompt*. Pequeñas ambigüedades en la petición podían llevar a soluciones incorrectas o incompletas, exigiendo un refinamiento constante de las instrucciones.
