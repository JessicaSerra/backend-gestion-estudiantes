"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
class token {
    constructor() { }
    static getJwtToken(playload) {
        return jsonwebtoken_1.default.sign({
            usuario: playload,
        }, this.seed, { expiresIn: this.caducidad });
    }
    static comprobarToken(userToken) {
        return new Promise((resolve, reject) => {
            jsonwebtoken_1.default.verify(userToken, this.seed, (err, decoded) => {
                if (err) {
                    reject();
                }
                else {
                    resolve(decoded);
                }
            });
        });
    }
}
token.seed = 'este-es-el-seed-de-mi-app-secreto';
//   private static caducidad: string = '30d';
token.caducidad = '30d';
exports.default = token;
