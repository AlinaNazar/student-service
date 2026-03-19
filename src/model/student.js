import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
        _id: {type: Number, required: true},
        name: {type: String, required: true},
        password: {type: String, required: true},
        scores: {
            type: Map,
            key: String,
            of: Number,
            default: {}
        }
    }, {
        versionKey: false,
        toObject: {
            virtuals: true,
            flattenMaps: true,
            transform(doc, ret) {
                ret.id = ret._id;
                delete ret._id;
                delete ret.password;
                return ret;
            }
        },
    })

const Student = mongoose.model('Student', studentSchema, 'college');

export default Student;

// export class Student {
//     constructor(id, name, password) {
//         this.id = id;
//         this.name = name;
//         this.password = password;
//         this.scores = {};
//     }
// }