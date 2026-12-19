import { Router } from 'express'
import mongoose from 'mongoose'
import * as tasks from '../controllers/taskController.js'

const router = Router()
function requireJson(req, res, next) {
  if (!req.is('application/json'))
    return res
      .status(415)
      .json({ message: 'Use Content-Type: application/json' })
  next()
}

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id))
    return res.status(400).json({ message: 'Invalid task ID' })
  next()
})
router.route('/').get(tasks.list).post(requireJson, tasks.create)
router
  .route('/:id')
  .get(tasks.read)
  .put(requireJson, tasks.update)
  .delete(tasks.remove)
export default router
