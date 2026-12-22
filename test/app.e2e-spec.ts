import request from 'supertest';

const api = request('http://127.0.0.1:3000');

describe('Project Manager', () => {
  it('lista os usuários', async () => {
    const response = await api.get('/users').expect(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('rejeita um id inválido', async () => {
    await api.get('/tasks/abc').expect(400);
  });
});
