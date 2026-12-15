import axios from 'axios'

// Same-origin: '/api' is forwarded to the backend (Next rewrite locally, ALB on AWS).
const apiClient = axios.create({
    baseURL: '/api',
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' }
})

export default apiClient
