import fs from "fs";
import path from "path";
import ProfGiftParser from "./giftParser2.js";

const filePath = path.join("data", "U1-p7-Adverbs.gift");

const data = fs.readFileSync(filePath, "utf8");

console.log("CONTENU FICHIER LU :\n", data);

const parser = new ProfGiftParser();
const questions = parser.parse(data);

console.log("Nombre de questions parsées :", questions.length);
console.log(questions[0]);
