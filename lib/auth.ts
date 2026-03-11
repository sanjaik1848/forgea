import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { adminUsers } from './db'
import { AdminUser } from './types'

const DEFAULT_SECRET = 'tech-forge-admin-secret'
const TOKEN_COOKIE = 'admin_token'
const TOKEN_TTL = 60 * 60 * 8

interface TokenPayload {
  sub: string
  role: string
  email: string
  name: string
}

const getSecret = () => process.env.ADMIN_JWT_SECRET || DEFAULT_SECRET

export const authenticateAdmin = async (email: string, password: string) => {
  const admin = adminUsers.find(user => user.email === email)
  if (!admin) {
    return null
  }
  const isMatch = await bcrypt.compare(password, admin.passwordHash)
  if (!isMatch) {
    return null
  }
  return admin
}

export const createAdminToken = (admin: AdminUser) => {
  const secret = getSecret()
  const payload: TokenPayload = {
    sub: admin.id,
    role: admin.role,
    email: admin.email,
    name: admin.name,
  }
  return jwt.sign(payload, secret, { expiresIn: TOKEN_TTL })
}

export const verifyAdminToken = (token?: string) => {
  if (!token) {
    return null
  }
  try {
    const secret = getSecret()
    return jwt.verify(token, secret) as TokenPayload
  } catch (error) {
    return null
  }
}

export const setAdminSession = (token: string) => {
  cookies().set(TOKEN_COOKIE, token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    maxAge: TOKEN_TTL,
    secure: process.env.NODE_ENV === 'production',
  })
}

export const clearAdminSession = () => {
  cookies().delete(TOKEN_COOKIE)
}

export const requireAdmin = () => {
  const token = cookies().get(TOKEN_COOKIE)?.value
  const payload = verifyAdminToken(token)
  if (!payload || payload.role !== 'admin') {
    return null
  }
  return payload
}
