import { chargerBanqueQuestions } from "./giftParser2.js";

// cache
let CACHE = null;

export function loadQuestionBank() {
  if (!CACHE) {
    CACHE = chargerBanqueQuestions("data");
  }
  return CACHE;
}
