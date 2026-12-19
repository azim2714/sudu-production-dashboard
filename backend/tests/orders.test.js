const request = require('supertest');
const { createApp } = require('../src/app');
const { createDatabase } = require('../src/database/database');

describe('Production Orders API', () => {
    let db;
    let app;

    beforeEach(() => {
        db = createDatabase(':memory:');
        app = createApp(db);
    });

    afterEach(() => {
        db.close();
    });

    test('should create a production order', async () => {
        const response = await request(app)
            .post('/api/orders')
            .send({
                productName: 'Test Product',
                quantity: 100,
                dueDate: '2027-01-15'
            });

        expect(response.status).toBe(201);
        expect(response.body.productName).toBe('Test Product');
        expect(response.body.quantity).toBe(100);
        expect(response.body.status).toBe('Pending');
    });

    test('should reject an invalid quantity', async () => {
        const response = await request(app)
            .post('/api/orders')
            .send({
                productName: 'Test Product',
                quantity: -5,
                dueDate: '2027-01-15'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'Quantity must be a positive integer.'
        );
    });

    test('should update an existing order status', async () => {
        const created = await request(app)
            .post('/api/orders')
            .send({
                productName: 'Test Product',
                quantity: 50,
                dueDate: '2027-01-15'
            });

        const response = await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ status: 'In Progress' });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('In Progress');
    });

        test('should reject an invalid due date', async () => {
        const response = await request(app)
            .post('/api/orders')
            .send({
                productName: 'Test Product',
                quantity: 100,
                dueDate: 'not-a-date'
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            'A valid due date is required (YYYY-MM-DD).'
        );
    });

    test('should reject an invalid status update', async () => {
        const created = await request(app)
            .post('/api/orders')
            .send({
                productName: 'Test Product',
                quantity: 50,
                dueDate: '2027-01-15'
            });

        const response = await request(app)
            .patch(`/api/orders/${created.body.id}`)
            .send({ status: 'Cancelled' });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Invalid order status.');
    });

    test('should return 404 when updating a nonexistent order', async () => {
        const response = await request(app)
            .patch('/api/orders/999')
            .send({ status: 'Completed' });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe(
            'Production order not found.'
        );
    });
});