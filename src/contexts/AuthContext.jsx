import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, checkAdminPermission } from '../lib/supabase'
import Cookies from 'js-cookie'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sessionToken, setSessionToken] = useState(null)

  useEffect(() => {
    // Initial session check
    checkUserSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setLoading(true)
        if (session) {
          setUser(session.user)
          setSessionToken(session.access_token)
          
          const cookieOptions = {
            secure: true,
            sameSite: 'strict'
          }
          if (rememberSession) {
            cookieOptions.expires = 7 // 7 days
          }
          Cookies.set('auth_token', session.access_token, cookieOptions)
          
          // Defer async check to prevent deadlocks, as per Supabase best practices
          setTimeout(async () => {
            try {
              const adminStatus = await checkAdminPermission(session.user.id)
              setIsAdmin(adminStatus)
            } catch (e) {
              console.error("Error during async admin check:", e)
              setIsAdmin(false)
            } finally {
              setLoading(false)
            }
          }, 0)

        } else {
          setUser(null)
          setIsAdmin(false)
          setSessionToken(null)
          Cookies.remove('auth_token')
          setLoading(false)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const checkUserSession = async () => {
    try {
      const token = Cookies.get('auth_token')
      if (token) {
        const { data: { user }, error } = await supabase.auth.getUser(token)
        if (user && !error) {
          setUser(user)
          setSessionToken(token)
          const adminStatus = await checkAdminPermission(user.id)
          setIsAdmin(adminStatus)
        } else {
          Cookies.remove('auth_token')
        }
      }
    } catch (error) {
      console.error('Session check error:', error)
      Cookies.remove('auth_token')
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (email, password, userData) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: userData }
      })
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signIn = async (email, password, remember = false) => {
    try {
      setRememberSession(remember)
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      return { data, error }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
      // State will be cleared by onAuthStateChange listener
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  const value = {
    user,
    isAdmin,
    loading,
    sessionToken,
    signUp,
    signIn,
    signOut
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
