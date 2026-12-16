import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { comparadorVisible, proyectos } from './config/portafolio'
import { sitio } from './config/sitio'

export const pintar = () => renderToString(<StrictMode><App /></StrictMode>)
export const publicados = [...proyectos.map((p) => p.id), ...(comparadorVisible ? ['comparador'] : [])]
export const lista = proyectos
export { sitio }
