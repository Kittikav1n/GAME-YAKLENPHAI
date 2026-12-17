import { randomInt } from "node:crypto";

const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

export function generateRoomCode() {
    let code = "";

    for (let i = 0; i < CODE_LENGTH; i++) {
        const index = randomInt(CHARACTERS.length);
        code += CHARACTERS[index];
    }
    return code;
}
