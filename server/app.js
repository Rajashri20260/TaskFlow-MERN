import express from 'express'
import routes from './routes/taskRoutes.js'
import handleError from './middleware/errorMiddleware.js'

const app = express()
app.use(express.json({ limit: '64kb' }))
app.use('/api/tasks', routes)
app.use((req, res) => res.status(404).json({ message: 'Route not found' }))
app.use(handleError)
export default app
