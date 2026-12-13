const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const PDFDocument = require('pdfkit');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename,'utf8');
  const result = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
  module._compile(result.outputText, filename);
};
const {worksheets,readingSheets} = require('../content/worksheets.ts');
const output = path.join(__dirname,'../public/printables');
fs.mkdirSync(output,{recursive:true});
Promise.all([...worksheets,...readingSheets].map(sheet=>new Promise((resolve,reject)=>{
  const doc = new PDFDocument({size:'A4',margin:50,info:{Title:sheet.title,Author:'Little English Wins'}});
  const stream=fs.createWriteStream(path.join(output,sheet.id+'.pdf'));
  stream.on('finish',resolve).on('error',reject);
  doc.pipe(stream);
  doc.fillColor('#6940D0').font('Helvetica-Bold').fontSize(12).text('LITTLE ENGLISH WINS');
  doc.moveDown(0.6).fillColor('#251C3B').fontSize(25).text(sheet.title);
  doc.moveDown(0.4).font('Helvetica').fontSize(12).text(sheet.description).moveDown();
  doc.text('Name: ________________________     Date: __________________');
  doc.moveDown();
  sheet.lines.forEach(line=>{if(line)doc.text(line,{lineGap:3}).moveDown(0.45);else doc.moveDown(0.65);});
  doc.end();
}))).catch(error=>{console.error(error);process.exitCode=1;});
