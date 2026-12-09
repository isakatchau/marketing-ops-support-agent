// Ask one question from the terminal: XAI_API_KEY=... npm run ask -- "How do I name a UTM campaign?"
import { answerQuestion } from '../lib/agent.js';
import { createGrokClient } from '../lib/llm.js';

const question = process.argv.slice(2).join(' ');
const result = await answerQuestion(question, { llm: createGrokClient(), log: (t) => console.error(JSON.stringify(t)) });
console.log(JSON.stringify(result, null, 2));
