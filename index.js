require('dotenv').config();
const express = require('express');
const app = express();

const port = process.env.PORT || 5511;

app.use(express.json());

const employeeRoutes = require('./routes/employeeRoutes');
app.use('/taxstore', employeeRoutes);

app.listen(port, () => {
    console.log(`Taxstore Server is running on port ${port}`);
});