import QuestionBank from "./QuestionBank.js";

const bank = new QuestionBank("data");
const all = bank.loadAll();

console.log("Nombre total de questions :", all.length);
console.log("Exemple :", all[0]);
