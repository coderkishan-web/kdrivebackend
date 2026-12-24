try {
  const { app } = require('../dist/app.js')
  module.exports = app
} catch (err) {
  module.exports = (_req, res) => {
    res.status(500).json({
      code: 'BACKEND_INIT_FAILED',
      message: err instanceof Error ? err.message : String(err),
    })
  }
}
