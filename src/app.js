import readline from "readline";
import fs from "fs";

import { loadQuestionBank } from "./QuestionBank.js";
import Examen from "./Examen.js";
import ExamSession from "./ExamSession.js";
import { sauvegarderExamenTravail, chargerExamenTravail } from "./ExamenRepository.js";

const bank = loadQuestionBank();
let session = null;

// Génère un ID unique pour un examen
function generateExamId() {
  return "EX" + Date.now();
}

// Interface utilisateur (console interactive)
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Affiche les commandes disponibles
function afficherAide() {
  console.log(`
COMMANDES DISPONIBLES :
  new_exam               -> créer un nouvel examen
  load_exam <id>         -> charger un examen sauvegardé (.json)
  list_bank              -> afficher les questions disponibles
  add <index>            -> ajouter une question
  delete <index>         -> supprimer une question
  save                   -> sauvegarder l'examen en cours (.json)
  finish                 -> terminer et générer le fichier GIFT
  help                   -> réafficher ce menu
  quit                   -> quitter le programme
  `);
}

console.log("=== MODE EXAMEN ===");
afficherAide();

rl.on("line", (input) => {
  const args = input.trim().split(" ");
  const cmd = args[0];

  //---------------------------------------------------------
  // new_exam → crée un nouvel examen en mémoire
  //---------------------------------------------------------
  if (cmd === "new_exam") {
    const id = generateExamId();
    session = new ExamSession(id);
    console.log(`Nouvel examen créé avec ID = ${id}`);
  }

  //---------------------------------------------------------
  // load_exam <id> → charge un .json existant
  //---------------------------------------------------------
  else if (cmd === "load_exam") {
    const id = args[1];
    if (!id) return console.log("Usage : load_exam <id>");

    const exam = chargerExamenTravail(id);
    if (!exam) return console.log("Aucun examen JSON trouvé avec cet ID.");

    session = new ExamSession(id);
    session.exam = exam;
    console.log(`Examen ${id} chargé. (${session.count()} questions)`);
  }

  //---------------------------------------------------------
  // list_bank → affiche la banque de questions
  //---------------------------------------------------------
  else if (cmd === "list_bank") {
    bank.forEach((q, i) => {
      console.log(`${i} - ${q.enonce}`);
    });
  }

  //---------------------------------------------------------
  // add <index>
  //---------------------------------------------------------
  else if (cmd === "add") {
    if (!session) return console.log("Aucun examen en cours.");

    const index = parseInt(args[1]);
    if (isNaN(index) || index < 0 || index >= bank.length) {
      return console.log("Index invalide.");
    }
    const ok = session.addQuestion(bank[index]);
    if (!ok) console.log("Cette question est déjà dans l'examen.");
    else console.log("Question ajoutée.");

    console.log(`-> ${session.count()} questions dans l'examen.`);
  }

  //---------------------------------------------------------
  // delete <index>
  //---------------------------------------------------------
  else if (cmd === "delete") {
    if (!session) return console.log("Aucun examen en cours.");

    const index = parseInt(args[1]);
    if (!session.deleteQuestion(index)) {
      return console.log("Index invalide.");
    }

    console.log("Question supprimée.");
    console.log(`-> ${session.count()} questions dans l'examen.`);
  }

  //---------------------------------------------------------
  // save → enregistre .json
  //---------------------------------------------------------
  else if (cmd === "save") {
    if (!session) return console.log("Aucun examen en cours.");

    sauvegarderExamenTravail(session.exam);
    console.log(`Examen sauvegardé dans data/exam_${session.exam.id}.json`);
  }

  //---------------------------------------------------------
  // finish → vérifie + génère GIFT
  //---------------------------------------------------------
  else if (cmd === "finish") {
    if (!session) return console.log("Aucun examen en cours.");

    if (!session.isValid()) {
      return console.log(
        `Examen NON conforme : il doit contenir entre 15 et 20 questions uniques.`
      );
    }

    const out = session.toGiftString();
    fs.writeFileSync(`data/exam_${session.exam.id}.gift`, out, "utf8");
    console.log(`Examen finalisé : data/exam_${session.exam.id}.gift`);
  }
//---------------------------------------------------------
// stats → affiche l'histogramme ASCII
//---------------------------------------------------------
else if (cmd === "stats") {
  if (!session) {
    console.log("Aucun examen en cours.");
    return;
  }

  import("./histogrammeExam.js").then(({ buildAsciiHistogram }) => {
    const stats = session.exam.getStatsTypesQuestions();
    const ascii = buildAsciiHistogram(stats);
    console.log("\n=== STATISTIQUES DE L'EXAMEN ===\n");
    console.log(ascii);
  }).catch(err => {
    console.error("Erreur lors de l'affichage des statistiques :", err);
  });
}

  //---------------------------------------------------------
  // help
  //---------------------------------------------------------
  else if (cmd === "help") {
    afficherAide();
  }

  //---------------------------------------------------------
  // quit
  //---------------------------------------------------------
  else if (cmd === "quit") {
    console.log("Fermeture.");
    rl.close();
  }

  //---------------------------------------------------------
  // commande inconnue
  //---------------------------------------------------------
  else {
    console.log("Commande inconnue. Tape 'help'.");
  }
});
