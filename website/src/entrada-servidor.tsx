import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { comparadorVisible, proyectos, videosProceso } from './config/portafolio'
import { sitio } from './config/sitio'

export const pintar = () => renderToString(<StrictMode><App /></StrictMode>)
export const publicados = [...[...proyectos, ...videosProceso].map((p) => p.id), ...(comparadorVisible ? ['comparador'] : [])]
export const lista = proyectos
export { sitio }
