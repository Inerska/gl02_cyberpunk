import { chargerBanqueQuestions } from "./giftParser2.js";

let CACHE = null;



function isExploitable(question) {
  // 1) au moins 1 bonne réponse
  if (!question.reponsesCorrectes || question.reponsesCorrectes.length === 0) {
    return false;
  }

  // 2) au moins 2 réponses proposées (éviter les questions “ouvertes cheloues”)
  if (!question.reponses || question.reponses.length < 2) {
    return false;
  }

  // 3) énoncé non vide / pas trop court
  if (!question.enonce || question.enonce.trim().length < 5) {
    return false;
  }

  return true;
}

export function loadQuestionBank() {
  if (!CACHE) {
    const toutes = chargerBanqueQuestions("data");

    // on garde seulement les questions “propres”
    CACHE = toutes.filter(isExploitable);
  }
  return CACHE;
}
