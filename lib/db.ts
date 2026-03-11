import bcrypt from 'bcryptjs'
import { AdminUser, AssessmentItem, BlogPost, CertificateRecord, ContentSection, CourseItem, EventItem, InternshipOpportunity, MediaAsset, NotificationItem, Order, Product, QuestionItem, Service, Settings, UserAccount } from './types'

const adminPasswordHash = bcrypt.hashSync('Admin@123', 10)

export const adminUsers: AdminUser[] = [
  {
    id: 'admin-1',
    email: 'admin@techforge.com',
    passwordHash: adminPasswordHash,
    name: 'Super Admin',
    role: 'admin',
  },
]

const now = new Date()

export const userAccounts: UserAccount[] = Array.from({ length: 8 }).map((_, index) => {
  const createdAt = new Date(now.getTime() - index * 86400000)
  return {
    id: `user-${index + 1}`,
    email: `user${index + 1}@example.com`,
    name: `User ${index + 1}`,
    status: index % 3 === 0 ? 'inactive' : 'active',
    createdAt: createdAt.toISOString(),
    lastActiveAt: new Date(createdAt.getTime() + 43200000).toISOString(),
  }
})

export const products: Product[] = [
  {
    id: 'product-1',
    name: 'Tech Forge Bootcamp',
    price: 399,
    status: 'active',
    createdAt: new Date(now.getTime() - 86400000 * 14).toISOString(),
  },
  {
    id: 'product-2',
    name: 'AI Starter Kit',
    price: 249,
    status: 'active',
    createdAt: new Date(now.getTime() - 86400000 * 20).toISOString(),
  },
]

export const services: Service[] = [
  {
    id: 'service-1',
    name: 'Custom Web Development',
    description: 'Full-stack development for web applications.',
    price: 1500,
    status: 'active',
    createdAt: new Date(now.getTime() - 86400000 * 30).toISOString(),
  },
  {
    id: 'service-2',
    name: 'Cloud Infrastructure Consulting',
    description: 'Architecture design and deployment on cloud platforms.',
    price: 2200,
    status: 'active',
    createdAt: new Date(now.getTime() - 86400000 * 45).toISOString(),
  },
]

export const blogPosts: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Scaling with Microservices',
    slug: 'scaling-with-microservices',
    status: 'published',
    publishedAt: new Date(now.getTime() - 86400000 * 10).toISOString(),
    createdAt: new Date(now.getTime() - 86400000 * 12).toISOString(),
  },
  {
    id: 'blog-2',
    title: 'Designing Modern UI Systems',
    slug: 'designing-modern-ui-systems',
    status: 'draft',
    publishedAt: null,
    createdAt: new Date(now.getTime() - 86400000 * 7).toISOString(),
  },
]

export const events: EventItem[] = [
  {
    id: 'event-1',
    title: 'Tech Forge Summit',
    startDate: new Date(now.getTime() + 86400000 * 14).toISOString(),
    endDate: new Date(now.getTime() + 86400000 * 15).toISOString(),
    location: 'Virtual',
    status: 'upcoming',
  },
  {
    id: 'event-2',
    title: 'AI Innovation Day',
    startDate: new Date(now.getTime() - 86400000 * 3).toISOString(),
    endDate: new Date(now.getTime() - 86400000 * 2).toISOString(),
    location: 'San Francisco',
    status: 'completed',
  },
]

export const orders: Order[] = [
  {
    id: 'order-1',
    userId: 'user-1',
    productId: 'product-1',
    serviceId: null,
    total: 399,
    status: 'paid',
    createdAt: new Date(now.getTime() - 86400000 * 6).toISOString(),
  },
  {
    id: 'order-2',
    userId: 'user-3',
    productId: 'product-2',
    serviceId: null,
    total: 249,
    status: 'paid',
    createdAt: new Date(now.getTime() - 86400000 * 4).toISOString(),
  },
  {
    id: 'order-3',
    userId: 'user-2',
    productId: 'product-1',
    serviceId: 'service-1',
    total: 1899,
    status: 'pending',
    createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
  },
]

export const contentSections: ContentSection[] = [
  {
    id: 'section-1',
    page: 'home',
    sectionKey: 'hero',
    title: 'Build the Future with Tech Forge',
    body: 'Join our community of innovators, learners, and builders.',
    mediaUrl: null,
    order: 1,
    visible: true,
  },
  {
    id: 'section-2',
    page: 'about',
    sectionKey: 'mission',
    title: 'Our Mission',
    body: 'Empowering students and businesses with cutting-edge technology.',
    mediaUrl: null,
    order: 1,
    visible: true,
  },
]

export const notifications: NotificationItem[] = [
  {
    id: 'notification-1',
    type: 'user',
    message: 'New user registration: user9@example.com',
    createdAt: new Date(now.getTime() - 3600000).toISOString(),
    read: false,
  },
  {
    id: 'notification-2',
    type: 'sale',
    message: 'New order placed by user3@example.com',
    createdAt: new Date(now.getTime() - 7200000).toISOString(),
    read: false,
  },
]

export const courses: CourseItem[] = [
  {
    id: 'course-1',
    title: 'Full-Stack Web Development',
    category: 'Web Development',
    instructor: 'Alex Johnson',
    duration: '12 weeks',
    level: 'Intermediate',
    rating: 4.8,
    price: 499,
    status: 'active',
    createdAt: new Date(now.getTime() - 86400000 * 18).toISOString(),
  },
  {
    id: 'course-2',
    title: 'Data Science Foundations',
    category: 'Data Science',
    instructor: 'Priya Singh',
    duration: '10 weeks',
    level: 'Beginner',
    rating: 4.6,
    price: 349,
    status: 'active',
    createdAt: new Date(now.getTime() - 86400000 * 25).toISOString(),
  },
]

export const internships: InternshipOpportunity[] = [
  {
    id: 'internship-1',
    title: 'Frontend Developer Internship',
    type: 'free',
    domain: 'React & Tailwind',
    duration: '6 weeks',
    mode: 'remote',
    difficulty: 'intermediate',
    stipend: null,
    description: 'Work on live UI revamps for client dashboards.',
    mentor: 'Sophia Lee',
    status: 'open',
    createdAt: new Date(now.getTime() - 86400000 * 9).toISOString(),
  },
  {
    id: 'internship-2',
    title: 'Cloud DevOps Trainee',
    type: 'paid',
    domain: 'AWS & Kubernetes',
    duration: '8 weeks',
    mode: 'hybrid',
    difficulty: 'advanced',
    stipend: 500,
    description: 'Assist with infrastructure automation & monitoring.',
    mentor: 'Michael Chen',
    status: 'open',
    createdAt: new Date(now.getTime() - 86400000 * 14).toISOString(),
  },
]

export const certificates: CertificateRecord[] = [
  {
    id: 'certificate-1',
    name: 'Tech Forge Foundations',
    issuedTo: 'User 1',
    course: 'Full-Stack Web Development',
    issueDate: new Date(now.getTime() - 86400000 * 5).toISOString(),
    status: 'active',
  },
  {
    id: 'certificate-2',
    name: 'Cloud Practitioner',
    issuedTo: 'User 3',
    course: 'Cloud DevOps Trainee',
    issueDate: new Date(now.getTime() - 86400000 * 2).toISOString(),
    status: 'active',
  },
]

export const assessments: AssessmentItem[] = [
  {
    id: 'assessment-1',
    title: 'Array Manipulation Basics',
    difficulty: 'easy',
    tags: ['array', 'iteration'],
    status: 'published',
    createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
  },
  {
    id: 'assessment-2',
    title: 'Dynamic Programming: Knapsack',
    difficulty: 'hard',
    tags: ['dp', 'knapsack'],
    status: 'draft',
    createdAt: new Date(now.getTime() - 86400000 * 12).toISOString(),
  },
]

export const mediaAssets: MediaAsset[] = [
  {
    id: 'media-1',
    type: 'image',
    label: 'Hero Background',
    url: '/images/hero-bg.png',
    page: 'home',
    sectionKey: 'hero',
    visible: true,
    uploadedAt: new Date(now.getTime() - 86400000 * 15).toISOString(),
  },
  {
    id: 'media-2',
    type: 'image',
    label: 'Practice Banner',
    url: '/images/practice-banner.png',
    page: 'practice',
    sectionKey: 'hero',
    visible: true,
    uploadedAt: new Date(now.getTime() - 86400000 * 6).toISOString(),
  },
]

export const questions: QuestionItem[] = [
  {
    id: 'question-1',
    type: 'MCQ',
    question: 'Which data structure provides O(1) average time complexity for insertion and lookup?',
    options: ['Array', 'Linked List', 'Hash Table', 'Binary Search Tree'],
    correctAnswer: 'Hash Table',
    solution: null,
    inputExample: null,
    outputExample: null,
    constraints: null,
    languages: [],
    difficulty: 'Easy',
    category: 'Data Structures',
    createdAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 5).toISOString(),
  },
  {
    id: 'question-2',
    type: 'Coding',
    question: 'Given an integer array nums, return true if any value appears at least twice in the array.',
    options: [],
    correctAnswer: null,
    solution: '// Use a hash set to check for duplicates',
    inputExample: 'Input: nums = [1,2,3,1]',
    outputExample: 'Output: true',
    constraints: '1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9',
    languages: ['Python', 'JavaScript', 'C++', 'Java'],
    difficulty: 'Easy',
    category: 'Arrays',
    createdAt: new Date(now.getTime() - 86400000 * 4).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 4).toISOString(),
  },
  {
    id: 'question-3',
    type: 'Coding',
    question: 'Implement a function to find the longest palindromic substring in a given string.',
    options: [],
    correctAnswer: null,
    solution: '// Dynamic programming or expand around center approach',
    inputExample: 'Input: s = "babad"',
    outputExample: 'Output: "bab" or "aba"',
    constraints: '1 <= s.length <= 1000',
    languages: ['Python', 'JavaScript', 'C++', 'Java'],
    difficulty: 'Medium',
    category: 'Strings',
    createdAt: new Date(now.getTime() - 86400000 * 3).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
  },
  {
    id: 'question-4',
    type: 'MCQ',
    question: 'Which algorithm is typically used for finding the shortest path in a weighted graph without negative edges?',
    options: ['Breadth First Search', "Dijkstra's Algorithm", "Kruskal's Algorithm", "Prim's Algorithm"],
    correctAnswer: "Dijkstra's Algorithm",
    solution: null,
    inputExample: null,
    outputExample: null,
    constraints: null,
    languages: [],
    difficulty: 'Medium',
    category: 'Graphs',
    createdAt: new Date(now.getTime() - 86400000 * 6).toISOString(),
    updatedAt: new Date(now.getTime() - 86400000 * 6).toISOString(),
  },
]

export const settings: Settings = {
  id: 'settings-1',
  siteName: 'Tech Forge',
  contactEmail: 'support@techforge.com',
  supportPhone: '+1 (800) 123-4567',
  theme: 'dark',
  maintenanceMode: false,
}
