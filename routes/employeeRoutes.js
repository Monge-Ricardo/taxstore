const express = require('express');
const db = require('../db');
const router = express.Router();

// GET ALL EMPLOYEES
router.get('/employees', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM employees');
        res.json(rows);
    } catch (err) {
        console.error('Error in endpoint:', err);
        res.status(500).json({ 
            message: err.message || 'Unknown error', 
            errorDetails: String(err),
            stack: err.stack
        });
    }
});

// GET EMPLOYEE BY ID
router.get('/employees/:id', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM employees WHERE id = $1', [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({
                status: 404,
                error: 'Not found',
                message: 'Employee not found'
            });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('Error in endpoint:', err);
        res.status(500).json({ 
            message: err.message || 'Unknown error', 
            errorDetails: String(err),
            stack: err.stack
        });
    }
});

// BUSINESS RULE 1: Years of service
router.get('/employees/:id/years-of-service', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT contract_date FROM employees WHERE id = $1', [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const contractDate = new Date(rows[0].contract_date);
        const currentDate = new Date();
        const yearsOfService = Math.floor((currentDate - contractDate) / (1000 * 60 * 60 * 24 * 365.25));

        res.json({ employee_id: req.params.id, years_of_service: yearsOfService });
    } catch (err) {
        console.error('Error in endpoint:', err);
        res.status(500).json({ 
            message: err.message || 'Unknown error', 
            errorDetails: String(err),
            stack: err.stack
        });
    }
});

// BUSINESS RULE 2: Total paid since contract date
router.get('/employees/:id/total-paid', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT contract_date, salary FROM employees WHERE id = $1', [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const contractDate = new Date(rows[0].contract_date);
        const currentDate = new Date();
        
        const yearsDiff = currentDate.getFullYear() - contractDate.getFullYear();
        const monthsDiff = currentDate.getMonth() - contractDate.getMonth();
        const totalMonths = (yearsDiff * 12) + monthsDiff;

        // Assuming salary is monthly as confirmed
        const totalPaid = totalMonths * rows[0].salary;

        res.json({ employee_id: req.params.id, total_paid: totalPaid, months_worked: totalMonths });
    } catch (err) {
        console.error('Error in endpoint:', err);
        res.status(500).json({ 
            message: err.message || 'Unknown error', 
            errorDetails: String(err),
            stack: err.stack
        });
    }
});

// BUSINESS RULE 3: Employee Analytics - List by total earnings (Highest to Lowest)
router.get('/analytics/earnings', async (req, res) => {
    try {
        const { rows } = await db.query('SELECT * FROM employees');

        const currentDate = new Date();

        const analytics = rows.map(employee => {
            const contractDate = new Date(employee.contract_date);
            const yearsDiff = currentDate.getFullYear() - contractDate.getFullYear();
            const monthsDiff = currentDate.getMonth() - contractDate.getMonth();
            const totalMonths = (yearsDiff * 12) + monthsDiff;
            
            const totalEarned = totalMonths * employee.salary;

            return {
                ...employee,
                months_worked: totalMonths,
                total_earned: totalEarned
            };
        });

        // Sort by total_earned descending
        analytics.sort((a, b) => b.total_earned - a.total_earned);

        res.json(analytics);
    } catch (err) {
        console.error('Error in endpoint:', err);
        res.status(500).json({ 
            message: err.message || 'Unknown error', 
            errorDetails: String(err),
            stack: err.stack
        });
    }
});

module.exports = router;
