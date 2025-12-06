import pkg from "@caporal/core";
import helloAction from "./action/helloAction.js";

import { chargerExamenParId } from "./ExamenRepository.js";
import { buildAsciiHistogram } from "./histogrammeExam.js";

const { program } = pkg;

program
  .name("My super program")
  .description("A program that does something.")
  .action(() => {
    console.log("Hello from main action!");
  });

program
  .command("hello", "Say hello")
  .action(helloAction);


program
  .command("profil_exam", "Génère le profil statistique d'un examen")
  .argument("<idExam>", "ID de l'examen (ex : demo)")
  .action(({ args, logger }) => {
      const exam = chargerExamenParId(args.idExam);

      if (!exam) {
          logger.error(`Erreur : examen "${args.idExam}" introuvable.`);
          return;
      }

      const stats = exam.getStatsTypesQuestions();
      const histo = buildAsciiHistogram(stats);

      logger.info(`Profil statistique de l'examen "${args.idExam}" :`);
      console.log(histo);
  });

program.run();
