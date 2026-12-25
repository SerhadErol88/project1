import{describe,it,expect}from'vitest';
import{readFileSync}from'node:fs';
import{resolve}from'node:path';
const worker=readFileSync(resolve(process.cwd(),'public/sw.js'),'utf8');
describe('PWA privacy safety',()=>{
 it('never caches API responses',()=>{expect(worker).toContain("url.pathname.startsWith('/api/')");expect(worker).toContain('return;');});
 it('excludes protected admin navigation',()=>expect(worker).toContain("url.pathname==='/yonetim'"));
 it('invalidates old cache namespaces',()=>expect(worker).toContain("keys.filter(k=>k!==CACHE)"));
});