// The Arrange Act Assert (AAA) pattern in TDD unit testing

import { beforeEach, describe, expect, it, jest } from '@jest/globals';

const mockRepo = {
    createStudent: jest.fn(),
    findStudentById: jest.fn(),
    deleteStudentById: jest.fn(),
    updateStudent: jest.fn(),
    updateStudentScore: jest.fn(),
    findStudentsByName: jest.fn(),
    countStudentsByName: jest.fn(),
    findStudentsMinScore: jest.fn()
};

jest.unstable_mockModule('../repository/studentRepository.js', () => mockRepo);

const studentService = await import('../service/studentService.js');

beforeEach(() => {
    jest.clearAllMocks();
});

describe('studentService', () => {
    it('addStudent returns false if student already exists', async () => {
        mockRepo.findStudentById.mockResolvedValue({ _id: '101' });

        const result = await studentService.addStudent({
            id: '101',
            name: 'Ann',
            password: 'secret'
        });

        expect(result).toBe(false);
        expect(mockRepo.createStudent).not.toHaveBeenCalled();
    });

    it('addStudent creates student and returns true if id is free', async () => {
        mockRepo.findStudentById.mockResolvedValue(null);

        const result = await studentService.addStudent({ id: '101', name: 'Ann', password: 'secret' });

        expect(result).toBe(true);
        expect(mockRepo.createStudent).toHaveBeenCalledWith({
            _id: '101',
            name: 'Ann',
            password: 'secret'
        });
    });

    it('findStudent delegates to repository', async () => {
        const student = { _id: '1', name: 'Tom' };
        mockRepo.findStudentById.mockResolvedValue(student);

        const result = await studentService.findStudent('1');

        expect(result).toBe(student);
        expect(mockRepo.findStudentById).toHaveBeenCalledWith('1');
    });

    it('deleteStudent delegates to repository', async () => {
        const deleted = { _id: '1' };
        mockRepo.deleteStudentById.mockResolvedValue(deleted);

        const result = await studentService.deleteStudent('1');

        expect(result).toBe(deleted);
        expect(mockRepo.deleteStudentById).toHaveBeenCalledWith('1');
    });

    it('updateStudent removes scores from result', async () => {
        const toObject = jest.fn().mockReturnValue({
            _id: '1',
            name: 'Updated',
            scores: { math: 90 }
        });
        mockRepo.updateStudent.mockResolvedValue({ toObject });

        const result = await studentService.updateStudent('1', { name: 'Updated' });

        expect(mockRepo.updateStudent).toHaveBeenCalledWith('1', { name: 'Updated' });
        expect(result).toEqual({
            _id: '1',
            name: 'Updated',
            scores: undefined
        });
    });

    it('addScore delegates to repository', async () => {
        const updated = { _id: '1' };
        mockRepo.updateStudentScore.mockResolvedValue(updated);

        const result = await studentService.addScore('1', 'math', 100);

        expect(result).toBe(updated);
        expect(mockRepo.updateStudentScore).toHaveBeenCalledWith('1', 'math', 100);
    });

    it('findByName delegates to repository', async () => {
        const students = [{ _id: '1', name: 'Ann' }];
        mockRepo.findStudentsByName.mockResolvedValue(students);

        const result = await studentService.findByName('Ann');

        expect(result).toBe(students);
        expect(mockRepo.findStudentsByName).toHaveBeenCalledWith('Ann');
    });

    it('countByNames delegates to repository', async () => {
        mockRepo.countStudentsByName.mockResolvedValue(2);

        const result = await studentService.countByNames(['Ann', 'Tom']);

        expect(result).toBe(2);
        expect(mockRepo.countStudentsByName).toHaveBeenCalledWith(['Ann', 'Tom']);
    });

    it('findByMinScore delegates to repository', async () => {
        const students = [{ _id: '1', scores: { math: 88 } }];
        mockRepo.findStudentsMinScore.mockResolvedValue(students);

        const result = await studentService.findByMinScore('math', 80);

        expect(result).toBe(students);
        expect(mockRepo.findStudentsMinScore).toHaveBeenCalledWith('math', 80);
    });
});
