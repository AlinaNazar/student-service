import * as repo from '../repository/studentRepository.js'

export const addStudent = async (req, res) => {
    const success = await repo.addStudent(req.body);
    if (success) {
        res.status(204).send();
    } else {
        res.status(409).send();
    }
}

export const findStudent = async (req, res) => {
    const student = await repo.findStudent(+req.params.id);
    if (student) {
        const {password, ...studentWithoutPassword} = student;
        res.json(studentWithoutPassword);
    } else {
        res.status(404).send();
    }
}

export const deleteStudent = async (req, res) => {
    const student = await repo.deleteStudent(+req.params.id);
    if (student) {
        const {password, ...studentWithoutPassword} = student;
        res.json(studentWithoutPassword);
    } else {
        res.status(404).send();
    }
}

export const updateStudent = async (req, res) => {
    const student = await repo.updateStudent(+req.params.id, req.body);
    if (student) {
        const {scores, ...studentWithoutScores} = student;
        res.json(studentWithoutScores);
    } else {
        res.status(404).send();
    }
}

export const addScore = async (req, res) => {
    const {examName, score} = req.body;
    const success = await repo.addScore(+req.params.id, examName, score);
    if (success) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
}

export const findByName = async (req, res) => {
    const resStudents = await repo.findByName(req.params.name);
    const studentsWithoutPassword = resStudents.map(student => ({...student, password: undefined}));
    res.json(studentsWithoutPassword);
}

export const countByNames = async (req, res) => {
    const names = Array.isArray(req.query.names) ? req.query.names : [req.query.names];
    const quantity = await repo.countByNames(names);
    res.json(quantity)
}

export const findByMinScore = async (req, res) => {
    const resStudents = await repo.findByMinScore(req.params.exam, +req.params.minScore);
    const studentsWithoutPassword = resStudents.map(student => ({...student, password: undefined}));
    res.json(studentsWithoutPassword);
}