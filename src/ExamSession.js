import Examen from "./Examen.js";

export default class ExamSession {
  constructor(id) {
    this.exam = new Examen(id);
  }

  addQuestion(question) {
    if (this.exam.contientQ(question)) {
      return false;
    }
    this.exam.ajouterQ(question);
    return true;
  }

  deleteQuestion(index) {
    if (index < 0 || index >= this.exam.questions.length) return false;
    this.exam.questions.splice(index, 1);
    return true;
  }

  getQuestions() {
    return this.exam.questions;
  }

  count() {
    return this.exam.nbQuestions();
  }

  toGiftString() {
    let out = "";
    this.exam.questions.forEach((q, i) => {
      out += `::Q${i+1}::${q.enonce} {\n`;
      q.reponses.forEach(r => {
        if (q.reponsesCorrectes.includes(r)) {
          out += `=${r}\n`;
        } else {
          out += `~${r}\n`;
        }
      });
      out += "}\n\n";
    });
    return out;
  }
}
