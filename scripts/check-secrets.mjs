// Basic pre-publication guard; never echo values or matching lines.
// Check tracked files and newly added, unignored candidate files.
import {execFileSync} from 'node:child_process';
import {readFileSync, existsSync} from 'node:fs';
const files=[...new Set(execFileSync('git',['ls-files','-z','--cached','--others','--exclude-standard'],{encoding:'utf8'}).split('\0').filter(Boolean))];
const checks=[
  ['possible API key', /\b(?:pk|sk)-[A-Za-z0-9_-]{24,}\b/],
  ['possible GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9_]{25,}|github_pat_[A-Za-z0-9_]{25,})\b/],
  ['private key', /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----/],
  ['literal credential', /\b(?:API_KEY|API_SECRET|ACCESS_TOKEN|CLIENT_SECRET|PASSWORD)\b\s*[:=]\s*["'][^"'\n]{16,}["']/i],
];
const issues=[];
for(const file of files){
  if(!existsSync(file))continue;
  if(/(?:^|\/)(?:\.env(?:\.|$)|[^/]+\.(?:db|sqlite3?|pem|key|dump))$/i.test(file)){
    issues.push([file,'private runtime file']);continue;
  }
  let data;
  try{data=readFileSync(file,'utf8')}catch{issues.push([file,'unreadable file']);continue}
  for(const [kind,pattern] of checks)if(pattern.test(data))issues.push([file,kind]);
}
for(const [file,kind] of issues)console.error(`${file}: ${kind} (value redacted)`);
console.log(`Checked ${files.length} candidate files; ${issues.length} findings.`);
if(issues.length)process.exitCode=1;
