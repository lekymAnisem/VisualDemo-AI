import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/react'
import {dark} from '@clerk/themes'
import { UserCreditsProvider } from './components/UserCreditsContext'
//Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
    throw new Error('Missing Clerk Publishable Key')
}

createRoot(document.getElementById('root')!).render(
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} appearance={{
        baseTheme: dark,
        variables: {
            colorPrimary: '#4f39f6',
            colorTextOnPrimaryBackground: '#ffffff'
        }
    }}>
        <BrowserRouter>
            <UserCreditsProvider>
                <App />
            </UserCreditsProvider>
        </BrowserRouter>
    </ClerkProvider>
)