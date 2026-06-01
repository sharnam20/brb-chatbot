const router = require('express').Router();
const {
  startSession,
  answerQuestion,
  resumeSession,
  generateBriefHandler,
  getHistory
} = require('../controllers/chatController');

router.post('/start', startSession);
router.post('/answer', answerQuestion);
router.post('/resume/:sessionId', resumeSession);
router.post('/generate-brief', generateBriefHandler);
router.get('/history/:sessionId', getHistory);

module.exports = router;
