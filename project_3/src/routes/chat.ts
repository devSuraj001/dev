import { Router, Request, Response, NextFunction } from 'express';
import NodeCache from 'node-cache';
import { getElectionInfo } from '../services/gemini';

const router = Router();
// Efficiency: Cache responses for 1 hour to reduce API calls
const cache = new NodeCache({ stdTTL: 3600 });

// Route to handle chat messages
// Explicitly typing the async handler to address TypeScript issues with Express 5
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message } = req.body;

    // Security: Input validation
    if (!message || typeof message !== 'string' || message.trim() === '') {
      res.status(400).json({ error: 'A valid message is required.' });
      return;
    }

    const query = message.trim();

    // Check if the response is in cache
    const cachedResponse = cache.get<string>(query);
    if (cachedResponse) {
      res.json({ response: cachedResponse, cached: true });
      return;
    }

    // Call the Gemini service
    const responseText = await getElectionInfo(query);

    // Store in cache
    cache.set(query, responseText);

    res.json({ response: responseText, cached: false });
  } catch (error) {
    console.error('Error handling chat request:', error);
    res.status(500).json({ error: 'An error occurred while processing your request.' });
  }
});

export default router;
