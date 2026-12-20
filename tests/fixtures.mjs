// A small fake Amazon Transcribe output: G's English line, Dadi's Telugu lines, a question.
const w = (content, start, end, lang) => ({ type: 'pronunciation', start_time: String(start), end_time: String(end), language_code: lang, alternatives: [{ content }] });
const p = (content) => ({ type: 'punctuation', alternatives: [{ content }] });

export const transcript = {
  results: {
    language_codes: [{ language_code: 'en-IN' }, { language_code: 'te-IN' }],
    items: [
      w("That's", 0.6, 0.9, 'en-IN'), w('one', 0.9, 1.2, 'en-IN'), w('kilo', 1.2, 1.6, 'en-IN'), w('of', 1.6, 1.7, 'en-IN'), w('mango', 1.7, 3.1, 'en-IN'), p('.'),
      w('ఇది', 4.2, 4.6, 'te-IN'), w('ఆవపిండి', 4.6, 5.4, 'te-IN'), w('Mustard', 5.6, 6.1, 'en-IN'), w('powder', 6.1, 6.7, 'en-IN'), p('.'),
      w('What', 7.5, 7.8, 'en-IN'), w('if', 7.8, 8.0, 'en-IN'), w("mine's", 8.0, 8.6, 'en-IN'), w('hotter', 8.6, 9.5, 'en-IN'), p('?'),
      w('ఘాటు', 10.0, 10.6, 'te-IN'), w('ఎక్కువైతే', 10.6, 11.6, 'te-IN'), w('తక్కువ', 11.6, 12.4, 'te-IN'), w('వెయ్యి', 12.4, 14.5, 'te-IN'),
      w('ఇప్పుడు', 17.2, 17.8, 'te-IN'), w('తాటి', 17.8, 18.4, 'te-IN'), w('బెల్లం', 18.4, 21.7, 'te-IN'),
    ],
  },
};
