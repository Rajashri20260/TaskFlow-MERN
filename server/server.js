import app from './app.js'
import { connectDB } from './config/db.js'

const port = Number(process.env.PORT || 5000)
try {
  await connectDB()
  app.listen(port, '127.0.0.1', () =>
    console.log('TaskFlow API listening on port', port),
  )
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
