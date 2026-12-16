import './estilos.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'

const raiz = document.getElementById('raiz')!
const app = <StrictMode><App /></StrictMode>
if (raiz.firstElementChild) hydrateRoot(raiz, app); else createRoot(raiz).render(app)
