import request from 'supertest';
import app from '../src/app';

// Mock the Gemini service to prevent actual API calls
jest.mock('../src/services/gemini', () => ({
  getElectionInfo: jest.fn().mockImplementation(async (query: string) => {
    if (query === 'error_trigger') {
      throw new Error('Mock API Error');
    }
    return `Mocked AI response for: ${query}`;
  }),
}));

describe('App Integration Tests', () => {
  describe('POST /api/chat', () => {
    it('should return 400 if message is missing', async () => {
      const response = await request(app).post('/api/chat').send({});
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'A valid message is required.');
    });

    it('should return 400 if message is empty', async () => {
      const response = await request(app).post('/api/chat').send({ message: '   ' });
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'A valid message is required.');
    });

    it('should return an AI response for a valid query and cache it', async () => {
      const query = 'How do I register to vote?';

      // First request (not cached)
      const response1 = await request(app).post('/api/chat').send({ message: query });
      expect(response1.status).toBe(200);
      expect(response1.body.response).toBe(`Mocked AI response for: ${query}`);
      expect(response1.body.cached).toBe(false);

      // Second request (should be cached)
      const response2 = await request(app).post('/api/chat').send({ message: query });
      expect(response2.status).toBe(200);
      expect(response2.body.response).toBe(`Mocked AI response for: ${query}`);
      expect(response2.body.cached).toBe(true);
    });

    it('should handle AI service errors gracefully', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({ message: 'error_trigger' });

      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'An error occurred while processing your request.');
    });
  });

  describe('Security and Efficiency', () => {
    it('should include Helmet security headers', async () => {
      const response = await request(app).get('/');
      expect(response.headers).toHaveProperty('x-xss-protection');
      expect(response.headers).toHaveProperty('x-frame-options');
      expect(response.headers).toHaveProperty('content-security-policy');
    });

    it('should apply rate limiting to /api routes', async () => {
      // Simulate multiple requests to hit the rate limit (limit is 100)
      for (let i = 0; i < 100; i++) {
        await request(app).post('/api/chat').send({ message: 'test' });
      }

      // The 101st request should be blocked
      const response = await request(app).post('/api/chat').send({ message: 'test' });
      expect(response.status).toBe(429); // Too Many Requests
    });
  });
});
