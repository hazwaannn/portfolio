import React from 'react'
import ReactDOM from 'react-dom/client'
import Portfolio from './Portfolio'
import Showcase from './showcase/Showcase'
import { LanguageProvider } from './i18n/LanguageProvider'
import './styles/index.css'

const showcase = new URLSearchParams(location.search).has('showcase')
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {showcase ? <Showcase /> : <LanguageProvider><Portfolio /></LanguageProvider>}
  </React.StrictMode>,
)
