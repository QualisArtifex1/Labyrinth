const fs=require('fs');let js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl'}}).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('index.tpl','utf8').replace('/*CODE*/',()=>js.replace(/<\/script/gi,'<\\/script')))
