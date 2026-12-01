/** Offline browser-test readiness check. Does not launch a browser or certify execution. */
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {ENGINE_VERSION} from './version.js';
const packages=['typescript','playwright','vite','react','react-dom','vue'];
export function doctor({target='.',resolvePackage=null,fileExists=existsSync,browserExecutable=null}={}){
 const projectRequire=createRequire(pathToFileURL(join(resolve(target),'package.json')));
 const pkgResolve=resolvePackage??((name)=>{try{projectRequire.resolve(name);return true;}catch{return false;}});
 const checks=packages.map(name=>{
  try{pkgResolve(name);return {id:`package:${name}`,status:'READY'};}
  catch{return {id:`package:${name}`,status:'MISSING',remediation:`npm install --no-audit --no-fund`};}
 });
 const playwrightReady=checks.find(c=>c.id==='package:playwright')?.status==='READY';
 let browser='NOT_CHECKED';
 if(playwrightReady){
  try{
   const pw=projectRequire('playwright');
   const executable=browserExecutable??pw.chromium.executablePath();
   browser=fileExists(resolve(executable))?'READY':'MISSING';
  }catch{browser='MISSING';}
 }
 checks.push({id:'browser:chromium',status:browser,...(browser==='MISSING'?{remediation:'npx playwright install chromium'}:{})});
 const ready=checks.every(c=>c.status==='READY');
 return {schema_version:'1.0',engine_version:ENGINE_VERSION,status:ready?'READY':'BLOCKED',checks,limitations:['Readiness only: no browser launched, no React/Vue test executed, and no execution provenance established.','Package resolution and executable presence do not guarantee successful launch or network connectivity.']};
}
