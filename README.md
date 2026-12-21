# Rollbook | Student Management REST API

Week 3 backend project by Srishti Kumari. An Express API registers students, lists and retrieves records, updates details and deletes records in MySQL. It runs independently of the Week 2 React demo.

## Local setup

Use Node.js 22 or newer, npm and MySQL 8.4. Start your local MySQL server. In a MySQL administrator session, create an application user. Replace the example password first.

```sql
CREATE USER 'rollbook'@'127.0.0.1' IDENTIFIED BY 'replace_with_your_local_password';
GRANT CREATE, SELECT, INSERT, UPDATE, DELETE ON student_management.* TO 'rollbook'@'127.0.0.1';
SHOW VARIABLES LIKE 'datadir';
```

1. Clone this repository and run `npm ci` in its folder.
2. Copy `.env.example` to `.env`. Set the local account password and port. For MySQL caching_sha2_password authentication, set DB_PUBLIC_KEY to the absolute path of the trusted MySQL server's public_key.pem in the data directory or a readable copy of that public file. Never copy the private key or commit passwords.
3. Run `npm run db:init`. This uses schema.sql to create the student_management database and students table if absent. Existing rows are preserved.
4. Run `npm start`. The server checks the table before listening on http://127.0.0.1:3000.
5. Open http://127.0.0.1:3000/health to confirm the database connection.

This is a local learning project without authentication. Use fictional records only. A public deployment would need access controls and encrypted transport.

## Routes

| Method | Path | Result |
| --- | --- | --- |
| GET | /health | 200 after a database read |
| POST | /api/students | 201 with the new record and Location header |
| GET | /api/students | 200 with all records, newest first |
| GET | /api/students/:id | 200 with one record |
| PUT | /api/students/:id | 200 with the replacement details |
| DELETE | /api/students/:id | 204 with no body |

Use the numeric id returned by POST in the URL. The separate studentId is the academic identifier. Send JSON for POST and PUT. Both require studentId, name, email, course and an integer year from 1 to 4. Status can be Active, Pending or Inactive and defaults to Active when omitted, including on replacement.

```json
{
  "studentId": "ST-101",
  "name": "Aditi Verma",
  "email": "aditi@example.com",
  "course": "Data Analytics",
  "year": 2,
  "status": "Active"
}
```

Invalid input returns 400, missing records return 404 and duplicate student IDs or emails return 409. The JSON limit is 16 KB. Unsupported body types return 415. User values are passed to prepared statements.

## Tests

Run `npm run test:unit` for validation tests. With the API running, open a second terminal and run `npm test` to execute the Postman collection through Newman.

Alternatively, import students.postman_collection.json into Postman. Select the collection, check that baseUrl matches your local port, and run all requests in order. The collection captures the new record's ID, checks duplicate and invalid submissions, reads back an update, deletes the test student and confirms removal. Use a test database. An interrupted run may leave a fictional record behind.

The included test-results.txt records the local Newman run against MySQL 8.4.13.
