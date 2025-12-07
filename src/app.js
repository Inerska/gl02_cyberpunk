import pkg from "@caporal/core";
import helloAction from "./action/helloAction.js";

import { loadQuestionBank } from "./QuestionBank.js";
import ExamSession from "./ExamSession.js";
import fs from "fs";

const { program } = pkg;

// Banque et session
const bank = loadQuestionBank();   // <-- bank = tableau de questions
let session = null;

// ----------------------
// new_exam
// ----------------------
program
  .command("new_exam", "Crée un nouvel examen")
  .argument("<id>", "Identifiant de l'examen")
  .action(({ args, logger }) => {
    session = new ExamSession(args.id);
    logger.info(`Nouvel examen créé avec ID = ${args.id}`);
  });

// ----------------------
// list_bank
// ----------------------
program
  .command("list_bank", "Liste toutes les questions disponibles")
  .action(() => {


    bank.forEach((q, i) => {
      console.log(`${i} - ${q.enonce}`);
    });
  });


// ----------------------
// add
// ----------------------
program
  .command("add", "Ajoute une question par son index")
  .argument("<index>", "Index de la question dans la banque")
  .action(({ args, logger }) => {

    if (!session) {
      logger.error("Aucun examen en cours. Utilise new_exam <id> d'abord.");
      return;
    }

    const index = parseInt(args.index);
    if (isNaN(index) || index < 0 || index >= bank.length) {
      logger.error("Index invalide.");
      return;
    }

    const q = bank[index];
    const ok = session.addQuestion(q);

    if (!ok) {
      logger.warn("Cette question est déjà dans l'examen.");
    } else {
      logger.info("Question ajoutée !");
    }

    console.log(`-> L'examen contient ${session.count()} questions.`);
  });

// ----------------------
// delete
// ----------------------
program
  .command("delete", "Supprime une question de l'examen")
  .argument("<index>", "Index de la question dans l'examen")
  .action(({ args, logger }) => {

    if (!session) {
      logger.error("Aucun examen en cours.");
      return;
    }

    const index = parseInt(args.index);
    const ok = session.deleteQuestion(index);

    if (!ok) {
      logger.error("Index invalide.");
      return;
    }

    logger.info("Question supprimée.");
    console.log(`-> L'examen contient ${session.count()} questions.`);
  });

// ----------------------
// save
// ----------------------
program
  .command("save", "Sauvegarde l'examen au format GIFT")
  .action(({ logger }) => {

    if (!session) {
      logger.error("Aucun examen en cours.");
      return;
    }

    const output = session.toGiftString();
    fs.writeFileSync(`exam_${session.exam.id}.gift`, output, "utf8");

    logger.info(`Examen sauvegardé dans exam_${session.exam.id}.gift`);
  });

// garder ton hello
program
  .command("hello", "Say hello")
  .action(helloAction);


program.run();
