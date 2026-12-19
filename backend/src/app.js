const express = require('express');

const cors = require('cors')

const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function createApp(db) {
    const app = express();

    app.use(cors({
        origin: (origin, callback) => {
            if (
                !origin ||
                origin === 'https://sudu-production-dashboard.vercel.app' ||
                /^https:\/\/sudu-production-dashboard-[a-z0-9]+-lightning-810b\.vercel\.app$/.test(origin)
            ) {
                callback(null, true)
            } else {
                callback(new Error('Not allowed by CORS'))
            }
        }
    }))

    app.use(express.json());

    // Retrieve all production orders
    app.get('/api/orders', (req, res) => {
        const orders = db.prepare(`
            SELECT
                id,
                product_name AS productName,
                quantity,
                status,
                due_date AS dueDate
            FROM production_orders
            ORDER BY id DESC
        `).all();

        res.json(orders);
    });

    // Create a production order
    app.post('/api/orders', (req, res) => {
        const { productName, quantity, dueDate } = req.body;

        if (typeof productName !== 'string' || !productName.trim()) {
            return res.status(400).json({
                message: 'Product name is required.'
            });
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: 'Quantity must be a positive integer.'
            });
        }

        if (!isValidDate(dueDate)) {
            return res.status(400).json({
                message: 'A valid due date is required (YYYY-MM-DD).'
            });
        }

        const result = db.prepare(`
            INSERT INTO production_orders
                (product_name, quantity, due_date)
            VALUES (?, ?, ?)
        `).run(productName.trim(), quantity, dueDate);

        const order = db.prepare(`
            SELECT
                id,
                product_name AS productName,
                quantity,
                status,
                due_date AS dueDate
            FROM production_orders
            WHERE id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(order);
    });

    // Update production order status
    app.patch('/api/orders/:id', (req, res) => {
        const id = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid order ID.'
            });
        }

        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status.'
            });
        }

        const result = db.prepare(`
            UPDATE production_orders
            SET status = ?
            WHERE id = ?
        `).run(status, id);

        if (result.changes === 0) {
            return res.status(404).json({
                message: 'Production order not found.'
            });
        }

        const order = db.prepare(`
            SELECT
                id,
                product_name AS productName,
                quantity,
                status,
                due_date AS dueDate
            FROM production_orders
            WHERE id = ?
        `).get(id);

        res.json(order);
    });

    return app;
}

module.exports = { createApp };