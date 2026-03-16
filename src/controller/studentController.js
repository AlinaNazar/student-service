import * as repo from '../repository/studentRepository.js'

export const addStudent = (req, res) => {
    const success = repo.addStudent(req.body);
    if (success) {
        res.status(204).send();
    } else {
        res.status(409).send();
    }
}

export const findStudent = (req, res) => {
    const student = repo.findStudent(+req.params.id);
    if (student) {
        const {password, ...studentWithoutPassword} = student;
        res.json(studentWithoutPassword);
    } else {
        res.status(404).send();
    }
}

export const deleteStudent = (req, res) => {
    const student = repo.deleteStudent(+req.params.id);
    if (student) {
        const {password, ...studentWithoutPassword} = student;
        res.json(studentWithoutPassword);
    } else {
        res.status(404).send();
    }
}

export const updateStudent = (req, res) => {
    const student = repo.updateStudent(+req.params.id, req.body);
    if (student) {
        const {scores, ...studentWithoutScores} = student;
        res.json(studentWithoutScores);
    } else {
        res.status(404).send();
    }
}

export const addScore = (req, res) => {
    const {examName, score} = req.body;
    const success = repo.addScore(+req.params.id, examName, score);
    if (success) {
        res.status(204).send();
    } else {
        res.status(404).send();
    }
}

export const findByName = (req, res) => {
    const resStudents = repo.findByName(req.params.name);
    const studentsWithoutPassword = resStudents.map(student => ({...student, password: undefined}));
    res.json(studentsWithoutPassword);
}

export const countByNames = (req, res) => {
    const names = Array.isArray(req.query.names) ? req.query.names : [req.query.names];
    const quantity = repo.countByNames(names);
    res.json(quantity)
}

export const findByMinScore = (req, res) => {
    const resStudents = repo.findByMinScore(req.params.exam, req.params.minScore);
    const studentsWithoutPassword = resStudents.map(student => ({...student, password: undefined}));
    res.json(studentsWithoutPassword);
}