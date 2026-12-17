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


app.get('/talk', (req, res) => {
    let talk = req.query.talkinput;
    console.log(talk);
    if (talk === undefined || talk.trim() === '') {
        res.send(html.replace('{{response}}', 'Please provide a message.'));
        return;
    }
    if (/hello|hi|hey|greetings|salutations|tjena|tja|hej/i.test(talk)) {
        responseid = 1;
    } else if (/how are you|how are you doing|how is it going|hur mår du|hur är läget/i.test(talk)) {
        responseid = 2;
    } else if (/vad gillar du att göra\?|what do you like to do\?|vad gillar du att göra|what do you like to do/i.test(talk)) {
        responseid = 3;
    } else if (/you are awesome|you are great|you are amazing|du är fantastisk|du är grym/i.test(talk)) {
        responseid = 4;
    } else {
        responseid = 0;
    }

    /* Stavade response fel till respons i databasen lite men iggnorera det*/

    db.query('SELECT * FROM responses WHERE responsid = ?', [responseid], (err, results) => {
        if (err) {
            console.error('Error fetching responses: ' + err.stack);
            return;
        }
        if (results.length === 0) {
            res.send(html.replace('{{response}}', 'No response found for the given input.'));
            return;
        }
        console.log('Responses: ', results);
        res.send(html.replace('{{response}}', results[0].respons));
    });
});


app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
