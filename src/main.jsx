import React from 'react'
import { createRoot } from 'react-dom/client'
import FEMFITApp from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FEMFITApp />
  </React.StrictMode>
)
