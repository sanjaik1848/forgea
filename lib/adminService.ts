import { adminUsers, assessments, blogPosts, certificates, contentSections, courses, events, internships, mediaAssets, notifications, orders, products, questions, services, settings, userAccounts } from './db'
import { AssessmentItem, BlogPost, CertificateRecord, ContentSection, CourseItem, EventItem, InternshipOpportunity, MediaAsset, NotificationItem, Order, Product, QuestionItem, Service, Settings, UserAccount } from './types'

const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`

export const listUsers = () => userAccounts

export const findUser = (id: string) => userAccounts.find(user => user.id === id)

export const createUser = (input: Pick<UserAccount, 'email' | 'name' | 'status'>) => {
  const now = new Date().toISOString()
  const user: UserAccount = {
    id: generateId('user'),
    email: input.email,
    name: input.name,
    status: input.status,
    createdAt: now,
    lastActiveAt: now,
  }
  userAccounts.unshift(user)
  return user
}

export const updateUser = (id: string, updates: Partial<Pick<UserAccount, 'email' | 'name' | 'status'>>) => {
  const user = findUser(id)
  if (!user) {
    return null
  }
  Object.assign(user, updates)
  return user
}

export const deleteUser = (id: string) => {
  const index = userAccounts.findIndex(user => user.id === id)
  if (index === -1) {
    return false
  }
  userAccounts.splice(index, 1)
  return true
}

export const listOrders = () => orders

export const filterOrders = (filters: { status?: Order['status']; userId?: string; productId?: string }) => {
  return orders.filter(order => {
    if (filters.status && order.status !== filters.status) {
      return false
    }
    if (filters.userId && order.userId !== filters.userId) {
      return false
    }
    if (filters.productId && order.productId !== filters.productId) {
      return false
    }
    return true
  })
}

export const updateOrder = (id: string, updates: Partial<Pick<Order, 'status'>>) => {
  const order = orders.find(item => item.id === id)
  if (!order) {
    return null
  }
  Object.assign(order, updates)
  return order
}

export const listProducts = () => products

export const createProduct = (input: Pick<Product, 'name' | 'price' | 'status'>) => {
  const product: Product = {
    id: generateId('product'),
    name: input.name,
    price: input.price,
    status: input.status,
    createdAt: new Date().toISOString(),
  }
  products.unshift(product)
  return product
}

export const updateProduct = (id: string, updates: Partial<Pick<Product, 'name' | 'price' | 'status'>>) => {
  const product = products.find(item => item.id === id)
  if (!product) {
    return null
  }
  Object.assign(product, updates)
  return product
}

export const deleteProduct = (id: string) => {
  const index = products.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  products.splice(index, 1)
  return true
}

export const listServices = () => services

export const createService = (input: Pick<Service, 'name' | 'description' | 'price' | 'status'>) => {
  const service: Service = {
    id: generateId('service'),
    name: input.name,
    description: input.description,
    price: input.price,
    status: input.status,
    createdAt: new Date().toISOString(),
  }
  services.unshift(service)
  return service
}

export const updateService = (id: string, updates: Partial<Pick<Service, 'name' | 'description' | 'price' | 'status'>>) => {
  const service = services.find(item => item.id === id)
  if (!service) {
    return null
  }
  Object.assign(service, updates)
  return service
}

export const deleteService = (id: string) => {
  const index = services.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  services.splice(index, 1)
  return true
}

export const listBlogPosts = () => blogPosts

export const createBlogPost = (input: Pick<BlogPost, 'title' | 'slug' | 'status'>) => {
  const now = new Date().toISOString()
  const post: BlogPost = {
    id: generateId('blog'),
    title: input.title,
    slug: input.slug,
    status: input.status,
    publishedAt: input.status === 'published' ? now : null,
    createdAt: now,
  }
  blogPosts.unshift(post)
  return post
}

export const updateBlogPost = (id: string, updates: Partial<Pick<BlogPost, 'title' | 'slug' | 'status'>>) => {
  const post = blogPosts.find(item => item.id === id)
  if (!post) {
    return null
  }
  Object.assign(post, updates)
  if (updates.status === 'published' && !post.publishedAt) {
    post.publishedAt = new Date().toISOString()
  }
  if (updates.status === 'draft') {
    post.publishedAt = null
  }
  return post
}

export const deleteBlogPost = (id: string) => {
  const index = blogPosts.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  blogPosts.splice(index, 1)
  return true
}

export const listEvents = () => events

export const createEvent = (input: Pick<EventItem, 'title' | 'startDate' | 'endDate' | 'location' | 'status'>) => {
  const event: EventItem = {
    id: generateId('event'),
    title: input.title,
    startDate: input.startDate,
    endDate: input.endDate,
    location: input.location,
    status: input.status,
  }
  events.unshift(event)
  return event
}

export const updateEvent = (id: string, updates: Partial<Pick<EventItem, 'title' | 'startDate' | 'endDate' | 'location' | 'status'>>) => {
  const event = events.find(item => item.id === id)
  if (!event) {
    return null
  }
  Object.assign(event, updates)
  return event
}

export const deleteEvent = (id: string) => {
  const index = events.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  events.splice(index, 1)
  return true
}

export const listContentSections = () => contentSections.sort((a, b) => a.order - b.order)

export const createContentSection = (input: Pick<ContentSection, 'page' | 'sectionKey' | 'title' | 'body' | 'mediaUrl' | 'order' | 'visible'>) => {
  const section: ContentSection = {
    id: generateId('section'),
    page: input.page,
    sectionKey: input.sectionKey,
    title: input.title,
    body: input.body,
    mediaUrl: input.mediaUrl,
    order: input.order,
    visible: input.visible,
  }
  contentSections.push(section)
  return section
}

export const updateContentSection = (id: string, updates: Partial<Omit<ContentSection, 'id'>>) => {
  const section = contentSections.find(item => item.id === id)
  if (!section) {
    return null
  }
  Object.assign(section, updates)
  return section
}

export const deleteContentSection = (id: string) => {
  const index = contentSections.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  contentSections.splice(index, 1)
  return true
}

export const listNotifications = () => notifications

export const markNotificationRead = (id: string) => {
  const notification = notifications.find(item => item.id === id)
  if (!notification) {
    return null
  }
  notification.read = true
  return notification
}

export const listSettings = () => settings

export const updateSettings = (updates: Partial<Settings>) => {
  Object.assign(settings, updates)
  return settings
}

export const listCourses = () => courses

export const createCourse = (input: Omit<CourseItem, 'id' | 'createdAt' | 'rating'> & { rating?: number }) => {
  const course: CourseItem = {
    id: generateId('course'),
    createdAt: new Date().toISOString(),
    rating: input.rating ?? 4.5,
    ...input,
  }
  courses.unshift(course)
  return course
}

export const updateCourse = (id: string, updates: Partial<Omit<CourseItem, 'id'>>) => {
  const course = courses.find(item => item.id === id)
  if (!course) {
    return null
  }
  Object.assign(course, updates)
  return course
}

export const deleteCourse = (id: string) => {
  const index = courses.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  courses.splice(index, 1)
  return true
}

export const listInternships = () => internships

export const createInternship = (input: Omit<InternshipOpportunity, 'id' | 'createdAt'>) => {
  const internship: InternshipOpportunity = {
    id: generateId('internship'),
    createdAt: new Date().toISOString(),
    ...input,
  }
  internships.unshift(internship)
  return internship
}

export const updateInternship = (id: string, updates: Partial<Omit<InternshipOpportunity, 'id'>>) => {
  const internship = internships.find(item => item.id === id)
  if (!internship) {
    return null
  }
  Object.assign(internship, updates)
  return internship
}

export const deleteInternship = (id: string) => {
  const index = internships.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  internships.splice(index, 1)
  return true
}

export const listCertificates = () => certificates

export const createCertificate = (input: Omit<CertificateRecord, 'id'>) => {
  const certificate: CertificateRecord = {
    id: generateId('certificate'),
    ...input,
  }
  certificates.unshift(certificate)
  return certificate
}

export const updateCertificate = (id: string, updates: Partial<Omit<CertificateRecord, 'id'>>) => {
  const certificate = certificates.find(item => item.id === id)
  if (!certificate) {
    return null
  }
  Object.assign(certificate, updates)
  return certificate
}

export const deleteCertificate = (id: string) => {
  const index = certificates.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  certificates.splice(index, 1)
  return true
}

export const listAssessments = () => assessments

export const createAssessment = (input: Omit<AssessmentItem, 'id' | 'createdAt'>) => {
  const assessment: AssessmentItem = {
    id: generateId('assessment'),
    createdAt: new Date().toISOString(),
    ...input,
  }
  assessments.unshift(assessment)
  return assessment
}

export const updateAssessment = (id: string, updates: Partial<Omit<AssessmentItem, 'id'>>) => {
  const assessment = assessments.find(item => item.id === id)
  if (!assessment) {
    return null
  }
  Object.assign(assessment, updates)
  return assessment
}

export const deleteAssessment = (id: string) => {
  const index = assessments.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  assessments.splice(index, 1)
  return true
}

export const listMediaAssets = () => mediaAssets

export const createMediaAsset = (input: Omit<MediaAsset, 'id' | 'uploadedAt'>) => {
  const media: MediaAsset = {
    id: generateId('media'),
    uploadedAt: new Date().toISOString(),
    ...input,
  }
  mediaAssets.unshift(media)
  return media
}

export const updateMediaAsset = (id: string, updates: Partial<Omit<MediaAsset, 'id'>>) => {
  const media = mediaAssets.find(item => item.id === id)
  if (!media) {
    return null
  }
  Object.assign(media, updates)
  return media
}

export const deleteMediaAsset = (id: string) => {
  const index = mediaAssets.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  mediaAssets.splice(index, 1)
  return true
}

export const listQuestions = () => questions

export const createQuestion = (input: Omit<QuestionItem, 'id' | 'createdAt' | 'updatedAt'>) => {
  const timestamp = new Date().toISOString()
  const question: QuestionItem = {
    id: generateId('question'),
    createdAt: timestamp,
    updatedAt: timestamp,
    ...input,
  }
  if (question.type === 'MCQ') {
    question.solution = null
    question.inputExample = null
    question.outputExample = null
    question.constraints = null
    question.languages = []
  } else {
    question.options = []
    question.correctAnswer = null
  }
  questions.unshift(question)
  return question
}

export const findQuestion = (id: string) => questions.find(item => item.id === id)

export const updateQuestion = (id: string, updates: Partial<Omit<QuestionItem, 'id' | 'createdAt'>>) => {
  const question = questions.find(item => item.id === id)
  if (!question) {
    return null
  }
  Object.assign(question, updates)
  question.updatedAt = new Date().toISOString()
  if (question.type === 'MCQ') {
    question.solution = null
    question.inputExample = null
    question.outputExample = null
    question.constraints = null
    question.languages = []
  }
  if (question.type === 'Coding') {
    question.options = []
    question.correctAnswer = null
  }
  return question
}

export const deleteQuestion = (id: string) => {
  const index = questions.findIndex(item => item.id === id)
  if (index === -1) {
    return false
  }
  questions.splice(index, 1)
  return true
}
