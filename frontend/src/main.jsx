import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster position="top-right" toastOptions={{
        style:{ background:'#1c1c21', color:'#f0ede8', border:'1px solid #2a2a32', fontFamily:'DM Sans,sans-serif', fontSize:'14px' },
        success:{ iconTheme:{ primary:'#c9a84c', secondary:'#0d0d0f' } },
      }}/>
    </BrowserRouter>
  </React.StrictMode>
)
