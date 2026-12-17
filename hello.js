let http = require('http');
const os = require('os');
const fs = require('fs');
const express = require('express');
const app = express();
const mysql = require('mysql2');
const port = 3000;
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');

app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'node'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to database.');
});

app.get('/', function(req, res) {
    res.send(html.replace('{{result}}', 'Result:'));
});

app.post('/', (req, res) => {
    let num1 = parseInt(req.body.num1);
    let num2 = parseInt(req.body.num2);
    let result = num1 + num2;
    res.send(html.replace('{{result}}', 'Result: ' + result));
    console.log(result);
});

app.get('/getusers', (req, res) => {
    db.query('SELECT * FROM users', (err, results) => {
    if (err) {
        console.error('Error fetching users: ' + err.stack);
        return;
    }
    console.log('Users: ', results);
    res.send(html.replace('{{users}}', JSON.stringify(results)));
});
});

app.get('/findsecondname', (req, res) => {
    let firstname = req.query.firstname;
    console.log(firstname);
    if (firstname === undefined || firstname.trim() === '') {
        res.send(html.replace('{{fullname}}', 'Please provide a firstname.'));
        return;
    }

    db.query('SELECT * FROM users WHERE firstname = ?', [firstname], (err, results) => {
        if (err) {
            console.error('Error fetching users: ' + err.stack);
            return;
        }
        if (results.length === 0) {
            res.send(html.replace('{{fullname}}', 'No user found for firstname: ' + firstname));
            return;
        }
        console.log('Users: ', results);
        res.send(html.replace('{{fullname}}', firstname + ' ' + results[0].secondname));
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
