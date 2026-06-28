const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const questionsPath = path.join(root, "data", "questions.js");
const source = fs.readFileSync(questionsPath, "utf8")
  .replace("const QUESTION_BANK =", "var QUESTION_BANK =")
  .replace("const UNREADABLE_QUESTIONS =", "var UNREADABLE_QUESTIONS =");

const context = {};
vm.createContext(context);
vm.runInContext(source, context, { filename: questionsPath });

const bank = context.QUESTION_BANK;
const unreadable = context.UNREADABLE_QUESTIONS;
const errors = [];

if (!Array.isArray(bank)) {
  errors.push("QUESTION_BANK must be an array.");
}

if (!Array.isArray(unreadable)) {
  errors.push("UNREADABLE_QUESTIONS must be an array.");
}

const ids = new Set();
const questions = Array.isArray(bank) ? bank : [];

for (const question of questions) {
  const label = question && question.id ? question.id : "<missing id>";

  for (const field of ["id", "unit", "type", "question", "answer"]) {
    if (!question || question[field] == null || question[field] === "") {
      errors.push(`${label}: missing required field "${field}".`);
    }
  }

  if (question && question.id) {
    if (ids.has(question.id)) errors.push(`${question.id}: duplicate id.`);
    ids.add(question.id);
  }

  if (question && question.type === "multiple_choice") {
    if (!Array.isArray(question.choices) || question.choices.length < 2) {
      errors.push(`${label}: multiple_choice questions need at least two choices.`);
    }

    if (!question.answerLetter) {
      errors.push(`${label}: missing answerLetter.`);
    } else if (Array.isArray(question.choices)) {
      const index = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".indexOf(question.answerLetter);
      if (index < 0 || question.choices[index] !== question.answer) {
        errors.push(`${label}: answerLetter does not match answer.`);
      }
    }
  }

  if (question && question.type === "map_label" && question.labelNumber == null) {
    errors.push(`${label}: map_label questions need labelNumber.`);
  }
}

if (errors.length) {
  console.error(`Question bank validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Question bank OK: ${questions.length} questions, ${Array.isArray(unreadable) ? unreadable.length : 0} unreadable records.`);

