import { afterAll, beforeAll, beforeEach, describe, expect, it } from '@jest/globals';
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';

import Student from '../model/student.js';
import studentRouter from '../routes/studentRoutes.js';

const app = express();
const testDbName = `student_service_test_${Date.now()}`;

app.use(express.json());
app.use(studentRouter);

app.use((req, res) => {
    res.status(404).type('text/plain; charset=utf-8').send('404 Not Found');
});

describe('studentController integration', () => {
    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: testDbName
        });
    });

    beforeEach(async () => {
        await Student.deleteMany({});
    });

    afterAll(async () => {
        if (mongoose.connection.db) {
            await mongoose.connection.db.dropDatabase();
        }
        await mongoose.disconnect();
    });

    describe('POST /student', () => {
        it('returns 204 for a valid new student', async () => {
            // Arrange
            const newStudent = {
                id: 101,
                name: 'Peter',
                password: 'secret101'
            };

            // Act
            const response = await request(app)
                .post('/student')
                .send(newStudent);

            // Assert
            expect(response.status).toBe(204);
            expect(response.text).toBe('');

            const storedStudent = await Student.findById(101).lean();
            expect(storedStudent).toMatchObject({
                _id: 101,
                name: 'Peter',
                password: 'secret101'
            });
        });

        it('returns 400 for an invalid body', async () => {
            // Arrange
            const invalidStudent = {
                id: 'wrong-id',
                name: 'Peter'
            };

            // Act
            const response = await request(app)
                .post('/student')
                .send(invalidStudent);

            // Assert
            expect(response.status).toBe(400);
            expect(response.text).toContain('"id" must be a number');
        });

        it('returns 409 when the student already exists', async () => {
            // Arrange
            await Student.create({
                _id: 101,
                name: 'Peter',
                password: 'secret101'
            });

            const duplicateStudent = {
                id: 101,
                name: 'Peter',
                password: 'another-secret'
            };

            // Act
            const response = await request(app)
                .post('/student')
                .send(duplicateStudent);

            // Assert
            expect(response.status).toBe(409);
            expect(response.text).toBe('');

            const students = await Student.find({ _id: 101 }).lean();
            expect(students).toHaveLength(1);
        });
    });

    describe('GET /student/:id', () => {
        it('returns 200 and student JSON without password and _id', async () => {
            // Arrange
            await Student.create({
                _id: 102,
                name: 'John',
                password: 'secret102',
                scores: { math: 87 }
            });

            // Act
            const response = await request(app).get('/student/102');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                id: 102,
                name: 'John',
                scores: {
                    math: 87
                }
            });
            expect(response.body.password).toBeUndefined();
            expect(response.body._id).toBeUndefined();
        });

        it('returns 404 when the student is not found', async () => {
            // Arrange
            const missingStudentId = 9991;

            // Act
            const response = await request(app).get(`/student/${missingStudentId}`);

            // Assert
            expect(response.status).toBe(404);
            expect(response.text).toBe('');
        });
    });

    describe('DELETE /student/:id', () => {
        it('returns 200 and deleted student JSON without password and _id', async () => {
            // Arrange
            await Student.create({
                _id: 103,
                name: 'Kate',
                password: 'secret103',
                scores: { physics: 93 }
            });

            // Act
            const response = await request(app).delete('/student/103');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                id: 103,
                name: 'Kate',
                scores: {
                    physics: 93
                }
            });
            expect(response.body.password).toBeUndefined();
            expect(response.body._id).toBeUndefined();

            const deletedStudent = await Student.findById(103).lean();
            expect(deletedStudent).toBeNull();
        });

        it('returns 404 when the student is not found', async () => {
            // Arrange
            const missingStudentId = 9992;

            // Act
            const response = await request(app).delete(`/student/${missingStudentId}`);

            // Assert
            expect(response.status).toBe(404);
            expect(response.text).toBe('');
        });
    });

    describe('PATCH /student/:id', () => {
        it('returns 200 for a valid body and updates the student', async () => {
            // Arrange
            await Student.create({
                _id: 104,
                name: 'Mike',
                password: 'secret104',
                scores: { chemistry: 76 }
            });

            const updatePayload = {
                name: 'Michael',
                password: 'new-secret104'
            };

            // Act
            const response = await request(app)
                .patch('/student/104')
                .send(updatePayload);

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                id: 104,
                name: 'Michael'
            });
            expect(response.body.password).toBeUndefined();
            expect(response.body._id).toBeUndefined();
            expect(response.body.scores).toBeUndefined();

            const updatedStudent = await Student.findById(104).lean();
            expect(updatedStudent).toMatchObject({
                _id: 104,
                name: 'Michael',
                password: 'new-secret104',
                scores: {
                    chemistry: 76
                }
            });
        });

        it('returns 400 for an invalid body', async () => {
            // Arrange
            const invalidPayload = {
                name: 12345
            };

            // Act
            const response = await request(app)
                .patch('/student/104')
                .send(invalidPayload);

            // Assert
            expect(response.status).toBe(400);
            expect(response.text).toContain('"name" must be a string');
        });

        it('returns 404 when the student is not found', async () => {
            // Arrange
            const updatePayload = {
                name: 'Ghost'
            };

            // Act
            const response = await request(app)
                .patch('/student/9993')
                .send(updatePayload);

            // Assert
            expect(response.status).toBe(404);
            expect(response.text).toBe('');
        });
    });

    describe('PATCH /score/student/:id', () => {
        it('returns 204 for a valid score update when the student exists', async () => {
            // Arrange
            await Student.create({
                _id: 105,
                name: 'Sara',
                password: 'secret105'
            });

            const scorePayload = {
                examName: 'math',
                score: 99
            };

            // Act
            const response = await request(app)
                .patch('/score/student/105')
                .send(scorePayload);

            // Assert
            expect(response.status).toBe(204);
            expect(response.text).toBe('');

            const updatedStudent = await Student.findById(105).lean();
            expect(updatedStudent.scores.math).toBe(99);
        });

        it('returns 400 for an invalid score body', async () => {
            // Arrange
            const invalidScorePayload = {
                examName: 'math',
                score: 120
            };

            // Act
            const response = await request(app)
                .patch('/score/student/105')
                .send(invalidScorePayload);

            // Assert
            expect(response.status).toBe(400);
            expect(response.text).toContain('"score" must be less than or equal to 100');
        });

        it('returns 404 when the student is not found', async () => {
            // Arrange
            const scorePayload = {
                examName: 'math',
                score: 85
            };

            // Act
            const response = await request(app)
                .patch('/score/student/9994')
                .send(scorePayload);

            // Assert
            expect(response.status).toBe(404);
            expect(response.text).toBe('');
        });
    });

    describe('GET /students/name/:name', () => {
        it('returns an array of found students without password and _id', async () => {
            // Arrange
            await Student.create([
                {
                    _id: 106,
                    name: 'Peter',
                    password: 'secret106',
                    scores: { math: 81 }
                },
                {
                    _id: 107,
                    name: 'peter',
                    password: 'secret107',
                    scores: { math: 91 }
                },
                {
                    _id: 108,
                    name: 'John',
                    password: 'secret108'
                }
            ]);

            // Act
            const response = await request(app).get('/students/name/Peter');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
            expect(response.body).toEqual(
                expect.arrayContaining([
                    {
                        id: 106,
                        name: 'Peter',
                        scores: { math: 81 }
                    },
                    {
                        id: 107,
                        name: 'peter',
                        scores: { math: 91 }
                    }
                ])
            );
            response.body.forEach((student) => {
                expect(student.password).toBeUndefined();
                expect(student._id).toBeUndefined();
            });
        });

        it('returns an empty array when no students are found', async () => {
            // Arrange
            await Student.create({
                _id: 109,
                name: 'Kate',
                password: 'secret109'
            });

            // Act
            const response = await request(app).get('/students/name/Unknown');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toEqual([]);
        });
    });

    describe('GET /quantity/students', () => {
        it('returns the correct number of matching students', async () => {
            // Arrange
            await Student.create([
                {
                    _id: 110,
                    name: 'Peter',
                    password: 'secret110'
                },
                {
                    _id: 111,
                    name: 'John',
                    password: 'secret111'
                },
                {
                    _id: 112,
                    name: 'Kate',
                    password: 'secret112'
                }
            ]);

            // Act
            const response = await request(app).get('/quantity/students?names=Peter&names=John');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toBe(2);
        });

        it('returns 0 when no students are found', async () => {
            // Arrange
            await Student.create({
                _id: 113,
                name: 'Kate',
                password: 'secret113'
            });

            // Act
            const response = await request(app).get('/quantity/students?names=Peter&names=John');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toBe(0);
        });
    });

    describe('GET /students/exam/:exam/minscore/:minScore', () => {
        it('returns students with score greater than or equal to the given minimum', async () => {
            // Arrange
            await Student.create([
                {
                    _id: 114,
                    name: 'Peter',
                    password: 'secret114',
                    scores: { math: 90 }
                },
                {
                    _id: 115,
                    name: 'John',
                    password: 'secret115',
                    scores: { math: 70 }
                },
                {
                    _id: 116,
                    name: 'Kate',
                    password: 'secret116',
                    scores: { math: 95 }
                }
            ]);

            // Act
            const response = await request(app).get('/students/exam/math/minscore/80');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
            expect(response.body).toEqual(
                expect.arrayContaining([
                    {
                        id: 114,
                        name: 'Peter',
                        scores: { math: 90 }
                    },
                    {
                        id: 116,
                        name: 'Kate',
                        scores: { math: 95 }
                    }
                ])
            );
            response.body.forEach((student) => {
                expect(student.password).toBeUndefined();
                expect(student._id).toBeUndefined();
            });
        });

        it('returns an empty array when there are no matching students', async () => {
            // Arrange
            await Student.create({
                _id: 117,
                name: 'Peter',
                password: 'secret117',
                scores: { math: 60 }
            });

            // Act
            const response = await request(app).get('/students/exam/math/minscore/80');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body).toEqual([]);
        });
    });
});
