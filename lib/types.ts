export type Role = 'admin'

export interface AdminUser {
  id: string
  email: string
  passwordHash: string
  name: string
  role: Role
}

export interface UserAccount {
  id: string
  email: string
  name: string
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
  lastActiveAt: string
}

export interface Product {
  id: string
  name: string
  price: number
  status: 'active' | 'archived'
  createdAt: string
}

export interface Service {
  id: string
  name: string
  description: string
  price: number
  status: 'active' | 'archived'
  createdAt: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  status: 'draft' | 'published'
  publishedAt: string | null
  createdAt: string
}

export interface CourseItem {
  id: string
  title: string
  category: 'Web Development' | 'Data Science' | 'Mobile Development' | 'DevOps' | 'AI/ML' | 'Design' | 'Business'
  instructor: string
  duration: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  rating: number
  price: number
  status: 'active' | 'archived'
  createdAt: string
}

export interface InternshipOpportunity {
  id: string
  title: string
  type: 'free' | 'paid'
  domain: string
  duration: string
  mode: 'remote' | 'hybrid' | 'onsite'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  stipend: number | null
  description: string
  mentor: string
  status: 'open' | 'closed'
  createdAt: string
}

export interface CertificateRecord {
  id: string
  name: string
  issuedTo: string
  course: string
  issueDate: string
  status: 'active' | 'revoked'
}

export interface AssessmentItem {
  id: string
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  tags: string[]
  status: 'draft' | 'published'
  createdAt: string
}

export interface MediaAsset {
  id: string
  type: 'image' | 'video' | 'icon'
  label: string
  url: string
  page: 'home' | 'practice' | 'courses' | 'internships' | 'services' | 'guide'
  sectionKey: string
  visible: boolean
  uploadedAt: string
}

export type QuestionType = 'MCQ' | 'Coding'

export interface QuestionItem {
  id: string
  type: QuestionType
  question: string
  options: string[]
  correctAnswer: string | null
  solution: string | null
  inputExample: string | null
  outputExample: string | null
  constraints: string | null
  languages: string[]
  difficulty: 'Easy' | 'Medium' | 'Hard'
  category: string
  createdAt: string
  updatedAt: string
}

export interface EventItem {
  id: string
  title: string
  startDate: string
  endDate: string
  location: string
  status: 'upcoming' | 'completed'
}

export interface Order {
  id: string
  userId: string
  productId: string
  serviceId: string | null
  total: number
  status: 'paid' | 'refunded' | 'pending'
  createdAt: string
}

export interface ContentSection {
  id: string
  page: 'home' | 'about' | 'services' | 'events' | 'contact'
  sectionKey: string
  title: string
  body: string
  mediaUrl: string | null
  order: number
  visible: boolean
}

export interface NotificationItem {
  id: string
  type: 'user' | 'sale' | 'update'
  message: string
  createdAt: string
  read: boolean
}

export interface Settings {
  id: string
  siteName: string
  contactEmail: string
  supportPhone: string
  theme: 'light' | 'dark'
  maintenanceMode: boolean
}
