import Examen from "./Examen.js";

export default class ExamSession {
  constructor(id) {
    this.exam = new Examen(id);
  }

  // Ajoute une question (retourne true si ajoutée)
  addQuestion(question) {
    if (this.exam.contientQ(question)) {
      return false;
    }
    this.exam.ajouterQ(question);
    return true;
  }

  // Supprime une question par son index
  deleteQuestion(index) {
    if (index < 0 || index >= this.exam.questions.length) {
      return false;
    }
    const q = this.exam.questions[index];
    this.exam.supprimerQ(q); 
    return true;
  }

  // Retourne une question de l'examen
  getQuestion(index) {
    return this.exam.questions[index] ?? null;
  }

  // Retourne toutes les questions
  getQuestions() {
    return this.exam.questions;
  }

  // Nombre de questions
  count() {
    return this.exam.nbQuestions();
  }

  // Validation selon le CDC
  isValid() {
    return this.exam.estValide();
  }

  // Conversion en format GIFT
    // Conversion en format GIFT (final)
  toGiftString() {
    let out = "";
    this.exam.questions.forEach((q, i) => {
      const typeLabel = q.type || "Choix multiples";

      const reponsesStr = q.reponses
        .map(r => {
          const prefix = q.reponsesCorrectes.includes(r) ? "=" : "~";
          return `${prefix}${r};`;
        })
        .join(" ");

      // Une seule ligne par question, pour matcher le parser du Repository
      out += `Q${i + 1}: [${typeLabel}] ${q.enonce} {${reponsesStr}}\n`;
    });
    return out;
  }

}
