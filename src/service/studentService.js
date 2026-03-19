import * as repo from '../repository/studentRepository.js';

export const addStudent = async ({id, name, password}) => {
    if (await repo.findStudentById(id)) {
        return false;
    }
    await repo.createStudent({_id: id, name, password});
    return true;
}

export const findStudent = async (id) => {
    const student = await repo.findStudentById(id);
    // if (student) {
    //     student.password = undefined;
    // }
    if (!student) return null;
    return student.toObject();

}

export const deleteStudent = async (id) => {
    const student = await repo.deleteStudentById(id);
    if (!student) return null;
    return student.toObject();
}

export const updateStudent = async (id, data) => {
    const student = await repo.updateStudent(id, data);
    if (!student) return null;
    return student.toObject();

}

export const addScore = async (id, exam, score) => {
    const student = await repo.updateStudentScore(id, exam, score);
    return !!student;
}

export const findByName = async (name) => {
    const students = await repo.findStudentsByName(name);
    return students.map(s => s.toObject());

}

export const countByNames = async (names) => {
    return await repo.countStudentsByName(names);
}

export const findByMinScore = async (exam, minScore) => {
    const students = await repo.findStudentsMinScore(exam, minScore);
    return students.map(s => s.toObject());
}
//
// function mapStudent(student) {
//     if (!student) return null;
//     const obj = student.toObject({flattenMaps: true});
//     obj.id = obj._id;
//     delete obj._id;
//     delete obj.password;
//     return obj;
// }