import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ServiceProvider } from './context/ServiceContext'
import { ContractProvider } from './context/ContractContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ServiceProvider>
      <ContractProvider>
        <App />
      </ContractProvider>
    </ServiceProvider>
  </StrictMode>,
)
