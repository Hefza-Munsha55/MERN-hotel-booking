import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import { AppProvider } from './context/AppContext.jsx'
import App from './App.jsx'
import './index.css'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
    throw new Error('Missing Clerk Publishable Key')
}

    // Custom Clerk Text
const clerkLocalization = {
    signIn: {
        start: {
            title: 'Welcome to Bupatara Chiangmai',
            subtitle: 'Sign in to continue your journey with us',
            actionText: 'Don’t have an account?',
            actionLink: 'Sign up',
        },
    },
    signUp: {
        start: {
            title: 'Join Bupatara Chiangmai',
            subtitle: 'Create your account to get started',
        },
    },
}

    // Bupatara Emerald Soft Glass Theme
const clerkAppearance = {
        // Hide Development Mode warning
    layout: {
        unsafe_disableDevelopmentModeWarnings: true,
    },

    variables: {
        colorPrimary: '#0F766E',
        colorPrimaryForeground: '#ffffff',
        colorForeground: '#0F172A',
        colorBackground: 'rgba(255, 255, 255, 0.92)',
        colorInput: 'rgba(255, 255, 255, 0.85)',
        colorInputForeground: '#0F172A',
        colorMuted: 'rgba(232, 240, 238, 0.85)',
        colorMutedForeground: '#64748B',
        colorNeutral: '#0F766E',
        colorModalBackdrop: 'rgba(11, 37, 40, 0.45)',
        colorDanger: '#bd4c46',
        colorSuccess: '#15803D',
        colorWarning: '#D97706',
        colorRing: 'rgba(15, 118, 110, 0.35)',
        colorShadow: 'rgba(15, 23, 42, 0.18)',
        borderRadius: '1rem',
        fontFamily: 'Mali, cursive',
        fontFamilyButtons: 'Mali, cursive',
        fontSize: '0.875rem',
    },

    elements: {
            // Modal background
        modalBackdrop: {
            backgroundColor: 'rgba(11, 37, 40, 0.45)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
        },

        modalContent: {
            backgroundColor: 'transparent',
            boxShadow: 'none',
        },

            // Main glass card
        card: {
            backgroundColor: 'rgba(255, 255, 255, 0.90)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.82)',
            borderRadius: '26px',
            boxShadow: '0 24px 70px rgba(11, 37, 40, 0.24)',
            overflow: 'hidden',
        },

        headerTitle: {
            color: '#0F172A',
            fontFamily: 'Mali, cursive',
            fontWeight: 600,
            letterSpacing: '-0.02em',
        },

        headerSubtitle: {
            color: '#64748B',
            fontFamily: 'Mali, cursive',
        },

            // Form fields
        formFieldLabel: {
            color: '#334155',
            fontWeight: 500,
        },

        formFieldInput: {
            backgroundColor: 'rgba(255, 255, 255, 0.82)',
            border: '1px solid rgba(15, 118, 110, 0.24)',
            borderRadius: '14px',
            color: '#0F172A',
            boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
        },

            // Primary button
        formButtonPrimary: {
            background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
            color: '#ffffff',
            borderRadius: '14px',
            boxShadow: '0 10px 22px rgba(15, 118, 110, 0.24)',
            fontFamily: 'Mali, cursive',
            fontWeight: 600,
            '&:hover': {
                filter: 'brightness(1.08)',
            },
        },

            // Social login buttons
        socialButtonsBlockButton: {
            backgroundColor: 'rgba(255, 255, 255, 0.78)',
            border: '1px solid rgba(15, 118, 110, 0.2)',
            borderRadius: '14px',
            color: '#0F172A',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)',
            '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: 'rgba(15, 118, 110, 0.42)',
            },
        },

        socialButtonsBlockButtonText: {
            color: '#0F172A',
            fontFamily: 'Mali, cursive',
            fontWeight: 500,
        },

        // Divider
        dividerLine: {
            backgroundColor: 'rgba(15, 118, 110, 0.2)',
        },

        dividerText: {
            color: '#64748B',
        },

            // Footer - Keep Sign up link visible
        footer: {
            background: 'linear-gradient(135deg, rgba(15, 76, 76, 0.96), rgba(11, 37, 40, 0.96))',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            padding: '18px 20px',
        },

        footerAction: {
            justifyContent: 'center',
        },

        footerActionText: {
            color: '#ffffff',
            fontFamily: 'Mali, cursive',
            fontWeight: 400,
        },

        footerActionLink: {
            color: '#ffffff',
            fontFamily: 'Mali, cursive',
            fontWeight: 700,
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
            '&:hover': {
                color: '#f2d8c8',
            },
        },

        footerPages: {
            backgroundColor: 'transparent',
        },

        footerPagesLink: {
            color: '#ffffff',
        },

            // Hide Secured by Clerk branding
        clerkBranding: {
            display: 'none',
        },

        clerkBrandingLink: {
            display: 'none',
        },

            // Error messages
        formFieldErrorText: {
            color: '#bd4c46',
        },

        alert: {
            borderRadius: '14px',
        },
    },
}

createRoot(document.getElementById('root')).render(
    <ClerkProvider
        publishableKey={PUBLISHABLE_KEY}
        appearance={clerkAppearance}
        localization={clerkLocalization}
    >
        <BrowserRouter>
            <AppProvider>
                <App />
            </AppProvider>
        </BrowserRouter>
    </ClerkProvider>
)