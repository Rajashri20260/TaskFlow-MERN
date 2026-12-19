export default function handleError(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.name === 'ValidationError') {
    const first = Object.values(error.errors)[0]
    return res
      .status(400)
      .json({
        message:
          first.kind === 'required' ? first.message : 'Invalid ' + first.path,
      })
  }
  if (error.type === 'entity.parse.failed')
    return res.status(400).json({ message: 'Malformed JSON' })
  if (error.status === 400)
    return res.status(400).json({ message: error.message })
  if (error.status === 413)
    return res.status(413).json({ message: 'Request too large' })
  if (error.status === 415)
    return res.status(415).json({ message: 'Unsupported request encoding' })
  console.error('Task request failed:', error.name)
  res
    .status(500)
    .json({ message: 'Unable to process the task. Please try again.' })
}
